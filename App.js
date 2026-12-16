import React, { useEffect, useRef, useState } from "react";
import { SafeAreaView, StatusBar, Text, View, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import * as FS from "expo-file-system/legacy";
import PlayerScreen from "./src/PlayerScreen";

const KEY = "gthm.library.v1";
const COVER = "gthm.cover.v1";
const FALLBACK = "#18232e";

export default function App() {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const pendingPlay = useRef(false);
  const [tracks, setTracks] = useState([]);
  const [idx, setIdx] = useState(0);
  const [cover, setCover] = useState(null);
  const [bg, setBg] = useState(FALLBACK);
  const [volume, setVolume] = useState(0.8);
  const [ready, setReady] = useState(false);
  const current = tracks[idx] || null;

  // Audio setup and saved-library restore are deliberately independent:
  // a failure in audio configuration must not prevent the app from opening.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: "doNotMix"
        });
      } catch (error) {
        console.warn("GTHM audio mode setup failed:", error);
      }

      try {
        const saved = await AsyncStorage.getItem(KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        if (alive && Array.isArray(parsed)) setTracks(parsed.filter(x => x && typeof x.uri === "string"));
      } catch (error) {
        console.warn("GTHM library restore failed:", error);
      }

      try {
        const savedCover = await AsyncStorage.getItem(COVER);
        if (alive && savedCover) {
          setCover(savedCover);
          readCoverColors(savedCover);
        }
      } catch (error) {
        console.warn("GTHM cover restore failed:", error);
      }

      if (alive) setReady(true);
    })();

    return () => { alive = false; };
  }, []);

  useEffect(() => {
    try { player.volume = volume; }
    catch (error) { console.warn("GTHM volume update failed:", error); }
  }, [player, volume]);

  useEffect(() => {
    if (!current?.uri || typeof player.replace !== "function") return;
    try {
      player.replace(current.uri);
      if (pendingPlay.current) {
        pendingPlay.current = false;
        player.play();
      }
    } catch (error) { pendingPlay.current = false; console.warn("GTHM track load failed:", error); }
  }, [player, current?.uri]);

  async function readCoverColors(uri) {
    // Load the optional native color module only when needed. If it is not
    // linked correctly on a device, the player still opens normally.
    try {
      const { getColors } = require("react-native-image-colors");
      const colors = await getColors(uri, { fallback: FALLBACK, cache: true, key: uri });
      const chosen = colors?.platform === "ios"
        ? (colors.background || colors.primary || FALLBACK)
        : (colors.dominant || colors.average || FALLBACK);
      if (typeof chosen === "string") setBg(chosen);
    } catch (error) {
      console.warn("GTHM cover color extraction unavailable:", error);
    }
  }

  async function importSongs() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        multiple: true,
        copyToCacheDirectory: true
      });
      if (result.canceled) return;
      if (!FS.documentDirectory) throw new Error("App documents folder is unavailable");

      const added = [];
      for (let i = 0; i < (result.assets || []).length; i++) {
        const file = result.assets[i];
        if (!file?.uri) continue;
        const safeName = (file.name || `audio-${Date.now()}-${i}.m4a`).replace(/[^\\w.-]/g, "_");
        const uri = `${FS.documentDirectory}track_${Date.now()}_${i}_${safeName}`;
        await FS.copyAsync({ from: file.uri, to: uri });
        added.push({
          id: uri,
          uri,
          name: safeName.replace(/\\.[^.]+$/, "")
        });
      }

      if (!added.length) return;
      const updated = [...tracks, ...added];
      setTracks(updated);
      await AsyncStorage.setItem(KEY, JSON.stringify(updated));
      if (!current) setIdx(0);
    } catch (error) {
      console.warn("GTHM import failed:", error);
      Alert.alert("Import error", "Не удалось добавить этот аудиофайл. Попробуй выбрать его ещё раз.");
    }
  }

  async function importCover() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "image/*",
        copyToCacheDirectory: true
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      if (!FS.documentDirectory) throw new Error("App documents folder is unavailable");

      const uri = `${FS.documentDirectory}cover_${Date.now()}`;
      await FS.copyAsync({ from: result.assets[0].uri, to: uri });
      setCover(uri);
      await AsyncStorage.setItem(COVER, uri);
      readCoverColors(uri);
    } catch (error) {
      console.warn("GTHM cover import failed:", error);
      Alert.alert("Cover error", "Не удалось загрузить обложку.");
    }
  }

  function playPause() {
    try {
      if (status?.playing) player.pause();
      else if (current) player.play();
      else importSongs();
    } catch (error) {
      console.warn("GTHM playback action failed:", error);
    }
  }

  function changeTrack(step) {
    if (!tracks.length) return;
    pendingPlay.current = true;
    setIdx(old => (old + step + tracks.length) % tracks.length);
  }

  function selectTrack(index) {
    if (index < 0 || index >= tracks.length) return;
    pendingPlay.current = true;
    setIdx(index);
  }

  if (!ready) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#080b10", justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "white" }}>GTHM</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#080b10" }}>
      <StatusBar barStyle="light-content" />
      <PlayerScreen
        track={current}
        tracks={tracks}
        cover={cover}
        background={bg}
        playing={!!status?.playing}
        position={status?.currentTime || 0}
        duration={status?.duration || 0}
        volume={volume}
        onVolume={setVolume}
        onImport={importSongs}
        onCover={importCover}
        onPlay={playPause}
        onNext={() => changeTrack(1)}
        onPrev={() => changeTrack(-1)}
        onSelect={selectTrack}
      />
      <View style={{ alignItems: "center", padding: 7 }}>
        <Text style={{ color: "#65717e", fontSize: 9, letterSpacing: 2 }}>GTHM · LOCAL MUSIC</Text>
      </View>
    </SafeAreaView>
  );
}
