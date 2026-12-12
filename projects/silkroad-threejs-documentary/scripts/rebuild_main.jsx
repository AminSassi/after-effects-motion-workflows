function T(s){var t=new Time();t.seconds=s;return t;}
function rebuild(plan){var p=app.project,log=[],seq=null;
 for(var i=0;i<p.sequences.numSequences;i++)if(p.sequences[i].name==plan.seq)seq=p.sequences[i];
 if(!seq)return "no seq";
 // backup copy of the current MAIN
 var hasBk=false;for(var i=0;i<p.sequences.numSequences;i++)if(p.sequences[i].name.indexOf("OLD - ")==0||p.sequences[i].name==plan.seq+" (before corrections)")hasBk=true;
 if(!hasBk){seq.clone();for(var i=0;i<p.sequences.numSequences;i++)if(p.sequences[i].name==plan.seq+" Copy")p.sequences[i].name=plan.seq+" (before corrections)";}
 // clear ONLY the tracks this plan fills (plus V2, where raw footage pictures land). Never touch the owner's other tracks.
 var own={"V2":1};for(var c=0;c<plan.clips.length;c++)own[plan.clips[c].track]=1;
 for(var tr=0;tr<seq.videoTracks.numTracks;tr++){if(!own["V"+(tr+1)])continue;var t=seq.videoTracks[tr];for(var j=t.clips.numItems-1;j>=0;j--)t.clips[j].remove(false,false);}
 for(var tr=0;tr<seq.audioTracks.numTracks;tr++){if(!own["A"+(tr+1)])continue;var t=seq.audioTracks[tr];for(var j=t.clips.numItems-1;j>=0;j--)t.clips[j].remove(false,false);}
 var bin=null;for(var k=0;k<p.rootItem.children.numItems;k++)if(p.rootItem.children[k].name=="SilkRoad Corrections")bin=p.rootItem.children[k]; if(!bin)bin=p.rootItem.createBin("SilkRoad Corrections");
 function search(b,nm){for(var k=0;k<b.children.numItems;k++){var c=b.children[k];if(c.type==2){var r=search(c,nm);if(r)return r;}else if(c.name==nm)return c;}return null;}
 var seen={};
 function find(path){if(path.indexOf("SEQ:")==0){var sn=path.substr(4);for(var i=0;i<p.sequences.numSequences;i++)if(p.sequences[i].name==sn)return p.sequences[i].projectItem;return null;}
  var nm=path.split("/").pop();var it=search(p.rootItem,nm);if(it){if(!seen[nm]){try{it.refreshMedia();}catch(e){} try{it.clearInPoint();it.clearOutPoint();}catch(e){} seen[nm]=1;}return it;}p.importFiles([new File(path).fsName],true,bin,false);return search(bin,nm);}
 for(var c=0;c<plan.clips.length;c++){var cl=plan.clips[c];var it=find(cl.file);if(!it){log.push("noimport "+cl.file);continue;}
   var ti=parseInt(cl.track.substr(1))-1;var trk=cl.track.charAt(0)=="V"?seq.videoTracks[ti]:seq.audioTracks[ti];
   trk.overwriteClip(it,cl.at_main);
   var placed=null;for(var j=0;j<trk.clips.numItems;j++){var x=trk.clips[j];if(Math.abs(x.start.seconds-cl.at_main)<0.02)placed=x;}
   if(!placed){log.push("notfound "+c+" "+cl.file.split("/").pop());continue;}
   placed.inPoint=T(cl.src_in); placed.end=T(cl.at_main+(cl.src_out-cl.src_in));
   if(cl.gain_db!==undefined){try{var vol=placed.components[0];for(var k=0;k<vol.properties.numItems;k++)if(vol.properties[k].displayName=="Level")vol.properties[k].setValue(Math.pow(10,(cl.gain_db-15)/20),true);}catch(e){log.push("gain "+e);}} }
 // placing a video file on an audio track also drops its picture on V2: remove it
 var v2=seq.videoTracks[1];for(var j=v2.clips.numItems-1;j>=0;j--)v2.clips[j].remove(false,false);
 var o={log:log,end:seq.end/254016000000,V2:v2.clips.numItems};
 for(var tr=0;tr<seq.audioTracks.numTracks;tr++){var t=seq.audioTracks[tr];var a=[];for(var j=0;j<t.clips.numItems;j++){var x=t.clips[j];a.push(Math.round(x.start.seconds*100)/100+"-"+Math.round(x.end.seconds*100)/100+"@"+Math.round(x.inPoint.seconds*100)/100);}o["A"+(tr+1)]=a;}
 var v=[];var t=seq.videoTracks[0];for(var j=0;j<t.clips.numItems;j++){var x=t.clips[j];v.push(x.name.substr(0,8)+" "+Math.round(x.start.seconds*100)/100+"-"+Math.round(x.end.seconds*100)/100+"@"+Math.round(x.inPoint.seconds*100)/100);}
 o.V1=v;return o;}
