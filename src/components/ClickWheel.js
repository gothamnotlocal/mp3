import React, { useRef } from "react";
import { View, Text, StyleSheet, Pressable, PanResponder } from "react-native";

export default function ClickWheel({ onMenu, onCenter, onNext, onPrevious, onRotate, onVolumeMode, volumeMode, volume }) {
  const lastAngle = useRef(null);
  const responder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      const { locationX: x, locationY: y } = evt.nativeEvent;
      lastAngle.current = Math.atan2(y - 110, x - 110);
    },
    onPanResponderMove: (evt) => {
      const { locationX: x, locationY: y } = evt.nativeEvent;
      const a = Math.atan2(y - 110, x - 110);
      if (lastAngle.current !== null) {
        let d = a - lastAngle.current;
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        if (Math.abs(d) > 0.025) onRotate(d * 7);
      }
      lastAngle.current = a;
    },
    onPanResponderRelease: () => { lastAngle.current = null; }
  })).current;

  return (
    <View style={styles.outer} {...responder.panHandlers}>
      <Pressable style={[styles.label, styles.menu]} onPress={onMenu}><Text style={styles.labelText}>MENU</Text></Pressable>
      <Pressable style={[styles.label, styles.prev]} onPress={onPrevious}><Text style={styles.arrow}>‹‹</Text></Pressable>
      <Pressable style={[styles.label, styles.next]} onPress={onNext}><Text style={styles.arrow}>››</Text></Pressable>
      <Pressable style={[styles.label, styles.volume]} onPress={onVolumeMode}><Text style={styles.labelText}>VOL</Text></Pressable>
      <Pressable style={styles.center} onPress={onCenter}>
        <Text style={styles.centerText}>{volumeMode ? Math.round(volume * 100) + "%" : "GTHM"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { width: 220, height: 220, borderRadius: 110, backgroundColor: "#e8edf0", borderWidth: 1, borderColor: "#9daab3", alignItems: "center", justifyContent: "center", shadowColor: "#9bdcff", shadowOpacity: 0.12, shadowRadius: 18, elevation: 8 },
  label: { position: "absolute", alignItems: "center", justifyContent: "center", zIndex: 2 },
  menu: { top: 13, left: 55, right: 55, height: 35 },
  prev: { left: 12, top: 83, width: 42, height: 50 },
  next: { right: 12, top: 83, width: 42, height: 50 },
  volume: { bottom: 13, left: 65, right: 65, height: 35 },
  labelText: { color: "#4b5a64", fontSize: 10, fontWeight: "900", letterSpacing: 1.5 },
  arrow: { color: "#4b5a64", fontSize: 19, fontWeight: "800" },
  center: { width: 86, height: 86, borderRadius: 43, backgroundColor: "#c5d0d7", borderWidth: 1, borderColor: "#9eabb4", alignItems: "center", justifyContent: "center" },
  centerText: { color: "#263640", fontSize: 12, fontWeight: "900", letterSpacing: 1 }
});