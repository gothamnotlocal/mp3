import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import ClickWheel from "../components/ClickWheel";

const time = n => {
  const s = Math.max(0, Math.floor(n || 0));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

export default function PlayerScreen({ track, playing, position, duration, volume, notice, onPlayPause, onImport, onVolumeChange, onNext, onPrevious }) {
  const [menu, setMenu] = useState(false);
  const [volumeMode, setVolumeMode] = useState(false);
  const progress = useMemo(() => duration > 0 ? Math.min(1, position / duration) : 0, [position, duration]);

  return (
    <ScrollView contentContainerStyle={styles.container} bounces={false}>
      <View style={styles.top}>
        <Text style={styles.logo}>GTHM</Text>
        <Text style={styles.notice}>● {notice}</Text>
      </View>
      <View style={styles.screen}>
        <View style={styles.screenTop}>
          <Text style={styles.screenTitle}>{menu ? "MUSIC" : "NOW PLAYING"}</Text>
          <Text style={styles.battery}>▰▰▰</Text>
        </View>
        {menu ? (
          <View>
            <Pressable style={styles.menuItem} onPress={onImport}><Text style={styles.menuText}>Import from Files</Text><Text>›</Text></Pressable>
            <Pressable style={styles.menuItem} onPress={() => setMenu(false)}><Text style={styles.menuText}>Now Playing</Text><Text>›</Text></Pressable>
            <Text style={styles.menuHint}>SoundCloud connection will be added after API credentials are available.</Text>
          </View>
        ) : (
          <View style={styles.now}>
            <View style={styles.art}><Text style={styles.artG}>G</Text><Text style={styles.artSmall}>THM</Text></View>
            <Text numberOfLines={1} style={styles.track}>{track.name}</Text>
            <Text numberOfLines={1} style={styles.artist}>{track.artist}</Text>
            <View style={styles.bar}><View style={[styles.fill, { width: (progress * 100) + "%" }]} /></View>
            <View style={styles.times}><Text>{time(position)}</Text><Text>{time(duration)}</Text></View>
            <Text style={styles.playState}>{playing ? "PLAYING" : "PAUSED"}</Text>
          </View>
        )}
      </View>
      <View style={styles.wheelWrap}>
        <ClickWheel
          onMenu={() => { setMenu(true); setVolumeMode(false); }}
          onCenter={onPlayPause} onNext={onNext} onPrevious={onPrevious}
          onRotate={delta => volumeMode && onVolumeChange(Math.max(0, Math.min(1, volume + delta * 0.035)))}
          onVolumeMode={() => { setVolumeMode(v => !v); setMenu(false); }}
          volumeMode={volumeMode} volume={volume}
        />
      </View>
      <Pressable style={styles.importButton} onPress={onImport}>
        <Text style={styles.importText}>＋  ADD MUSIC FROM FILES</Text>
      </Pressable>
      <Text style={styles.hint}>{volumeMode ? "ROTATE WHEEL TO CHANGE VOLUME" : "MENU · CENTER PLAY/PAUSE · VOLUME MODE"}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 22, paddingBottom: 12 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 22 },
  logo: { color: "#f4f7fb", fontSize: 19, fontWeight: "900", letterSpacing: 6 },
  notice: { color: "#8da0ad", fontSize: 8, letterSpacing: 1 },
  screen: { backgroundColor: "#dce5e9", borderRadius: 13, minHeight: 280, padding: 14, borderWidth: 5, borderColor: "#303a43" },
  screenTop: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderColor: "#aab7be", paddingBottom: 8 },
  screenTitle: { color: "#24313a", fontSize: 10, fontWeight: "900", letterSpacing: 2 },
  battery: { color: "#26343c" },
  now: { alignItems: "center", paddingTop: 14 },
  art: { width: 116, height: 116, backgroundColor: "#17232d", borderRadius: 8, alignItems: "center", justifyContent: "center", marginBottom: 13 },
  artG: { color: "#eaf7ff", fontSize: 65, fontWeight: "200" },
  artSmall: { color: "#8bd8ff", fontSize: 9, letterSpacing: 5, marginTop: -8 },
  track: { color: "#1d2b34", fontWeight: "800", fontSize: 15, maxWidth: "100%" },
  artist: { color: "#53636d", fontSize: 11, marginTop: 3 },
  bar: { height: 4, backgroundColor: "#aab7be", width: "100%", borderRadius: 5, marginTop: 19 },
  fill: { height: 4, backgroundColor: "#273a46", borderRadius: 5 },
  times: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginTop: 5, color: "#42525c" },
  playState: { color: "#41535e", fontSize: 9, letterSpacing: 2, marginTop: 9 },
  menuItem: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 18, borderBottomWidth: 1, borderColor: "#b8c4ca" },
  menuText: { color: "#1c2b34", fontWeight: "700" },
  menuHint: { color: "#52616a", fontSize: 10, marginTop: 18 },
  wheelWrap: { alignItems: "center", marginTop: 25 },
  importButton: { marginTop: 18, borderWidth: 1, borderColor: "#34424e", borderRadius: 30, paddingVertical: 14, alignItems: "center" },
  importText: { color: "#dce8f0", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  hint: { textAlign: "center", color: "#66727c", fontSize: 8, letterSpacing: 1, marginTop: 12 }
});