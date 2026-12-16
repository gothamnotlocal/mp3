import React,{useEffect,useState} from "react";
import {SafeAreaView,StatusBar,Text,View,Alert} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import * as FS from "expo-file-system/legacy";
import {getColors} from "react-native-image-colors";
import PlayerScreen from "./src/PlayerScreen";
const KEY="gthm.library.v1",COVER="gthm.cover.v1";
export default function App(){
 const player=useAudioPlayer(null),status=useAudioPlayerStatus(player);
 const [tracks,setTracks]=useState([]),[idx,setIdx]=useState(0),[cover,setCover]=useState(null),[bg,setBg]=useState("#18232e"),[volume,setVolume]=useState(.8),[ready,setReady]=useState(false);
 const current=tracks[idx]||null;
 useEffect(()=>{(async()=>{try{await setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:true,interruptionMode:"doNotMix"});setTracks(JSON.parse(await AsyncStorage.getItem(KEY)||"[]"));const c=await AsyncStorage.getItem(COVER);if(c){setCover(c);palette(c);}}catch(e){}setReady(true);})();},[]);
 useEffect(()=>{player.volume=volume;},[volume]);
 useEffect(()=>{if(current?.uri)player.replace(current.uri);},[current?.uri]);
 async function palette(uri){try{const c=await getColors(uri,{fallback:"#18232e",cache:true,key:uri});setBg(c.platform==="ios"?(c.background||"#18232e"):(c.dominant||c.average||"#18232e"));}catch(e){}}
 async function importSongs(){try{const r=await DocumentPicker.getDocumentAsync({type:"audio/*",multiple:true,copyToCacheDirectory:true});if(r.canceled)return;const add=[];for(const f of r.assets||[]){const uri=FS.documentDirectory+"track_"+Date.now()+"_"+f.name.replace(/[^\w.-]/g,"_");await FS.copyAsync({from:f.uri,to:uri});add.push({id:uri,uri,name:f.name.replace(/\.[^.]+$/,"")});}const next=[...tracks,...add];setTracks(next);await AsyncStorage.setItem(KEY,JSON.stringify(next));if(!current&&add.length)setIdx(0);}catch(e){Alert.alert("Import error","This audio file could not be imported.");}}
 async function importCover(){try{const r=await DocumentPicker.getDocumentAsync({type:"image/*",copyToCacheDirectory:true});if(r.canceled)return;const uri=FS.documentDirectory+"cover_"+Date.now();await FS.copyAsync({from:r.assets[0].uri,to:uri});setCover(uri);await AsyncStorage.setItem(COVER,uri);palette(uri);}catch(e){Alert.alert("Cover error","Could not load artwork.");}}
 function next(step){if(!tracks.length)return;setIdx((idx+step+tracks.length)%tracks.length);player.play();}
 if(!ready)return <SafeAreaView style={{flex:1,backgroundColor:"#080b10",justifyContent:"center",alignItems:"center"}}><Text style={{color:"white"}}>GTHM</Text></SafeAreaView>;
 return <SafeAreaView style={{flex:1,backgroundColor:"#080b10"}}><StatusBar barStyle="light-content"/><PlayerScreen track={current} tracks={tracks} cover={cover} background={bg} playing={!!status.playing} position={status.currentTime||0} duration={status.duration||0} volume={volume} onVolume={setVolume} onImport={importSongs} onCover={importCover} onPlay={()=>status.playing?player.pause():current?player.play():importSongs()} onNext={()=>next(1)} onPrev={()=>next(-1)} onSelect={i=>{setIdx(i);player.play();}}/><View style={{alignItems:"center",padding:7}}><Text style={{color:"#65717e",fontSize:9,letterSpacing:2}}>GTHM · LOCAL MUSIC</Text></View></SafeAreaView>;
}