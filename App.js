import React, { useEffect, useState } from "react";
import { SafeAreaView, StatusBar, StyleSheet, Text, View } from "react-native";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import PlayerScreen from "./src/screens/PlayerScreen";

export default function App() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [track, setTrack] = useState({ name: "No song selected", artist: "Choose music from Files" });
  const [volume, setVolume] = useState(0.8);
  const [notice, setNotice] = useState("READY");

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);

  useEffect(() => { player.volume = volume; }, [player, volume]);

  async function importTrack() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*", copyToCacheDirectory: true, multiple: false
      });
      if (result.canceled || !result.assets?.[0]) return;
      const file = result.assets[0];
      player.replace(file.uri);
      setTrack({ name: file.name || "Imported audio", artist: "ON THIS IPHONE" });
      setNotice("LOCAL FILE LOADED");
      player.play();
    } catch (e) {
      setNotice("COULD NOT OPEN FILE");
    }
  }

  function togglePlayback() {
    if (track.name === "No song selected") { importTrack(); return; }
    if (status.playing) player.pause();
    else player.play();
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <PlayerScreen
        track={track} playing={!!status.playing}
        position={status.currentTime || 0} duration={status.duration || 0}
        volume={volume} notice={notice}
        onPlayPause={togglePlayback} onImport={importTrack}
        onVolumeChange={setVolume}
        onNext={() => setNotice("ADD MORE TRACKS TO USE NEXT")}
        onPrevious={() => setNotice("ADD MORE TRACKS TO USE PREVIOUS")}
      />
      <View style={styles.footer}><Text style={styles.footerText}>GTHM · MUSIC PLAYER</Text></View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#07090c" },
  footer: { alignItems: "center", paddingBottom: 8 },
  footerText: { color: "#59636d", fontSize: 9, letterSpacing: 3 }
});