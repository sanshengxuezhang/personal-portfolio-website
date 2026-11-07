import { LanguageProvider } from '../i18n/Language'
import { Localized } from '../i18n/Language'
import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import assets from './assets.json'
import './demo.css'
import './extension.css'
import { useNoise } from './useNoise'

const home=assets['38:1350'], device=assets['18:238'], light=assets['518:388'], scan=assets['23:571']
const titles={home:'我的设备',scan:'添加设备',device:'设备控制',eq:'EQ 调节',light:'氛围灯效控制',mic:'话筒音效',nature:'自然音源'}
const natureNames=['森林的呼吸','风声','雷雨声','雨声入眠','卧室听雨','火车']
const modes=['默认','彩色渐变','彩色呼吸','单色交替','单色呼吸']
const frequencies=['31','63','125','250','500','1K','2K','4K','8K','16K']
const presets=[['默认',assets.eq.imgFrame49,[0,0,0,0,0,0,0,0,0,0]],['摇滚',assets.eq.imgFrame50,[5,4,2,-1,-2,0,2,4,5,4]],['流行',assets.eq.imgFrame51,[-1,1,3,4,3,1,0,-1,1,2]],['乡村',assets.eq.imgFrame52,[2,1,0,2,4,3,2,1,2,3]]]
const features=[['EQ调节','eq','imgGroup2'],['氛围灯效控制','light','imgEntypoLightUp'],['矩阵灯光控制',null,'imgEntypoLightUp1'],['话筒音效','mic','imgGroup1'],['自然音源','nature','imgFluentSoundWaveCircle24Regular'],['更多',null,'imgGroup']]

function Product({className='',src=device.img202581211}) {return <Localized>{(<div className={`product ${className}`}><img src={src} alt="泛歌 H31 音箱"/></div>)}</Localized>}
function Icon({name}) {return <Localized>{(<img className="navigation-icon" src={assets.icons[name]} alt=""/>)}</Localized>}

function OpeningGlow({position,src,reduced}) {
 const [route]=useState(()=>{
  const top=position==='top'
  const x=()=>top?-160+Math.random()*200:-40+Math.random()*210
  const y=()=>top?-40+Math.random()*220:-160+Math.random()*220
  return {x:[0,x(),x()],y:[0,y(),y()]}
 })
 return <Localized>{(<motion.img className={`launch-glow launch-glow-${position}`} src={src} alt="" animate={reduced?{x:0,y:0}:route} transition={{duration:2.4,ease:'easeInOut',times:[0,0.5,1]}}/>)}</Localized>
}

function Demo() {
 const [screen,setScreen]=useState('home'),[found,setFound]=useState(false),[connecting,setConnecting]=useState(false)
 const [lamp,setLamp]=useState(false),[mode,setMode]=useState('默认'),[brightness,setBrightness]=useState(1)
 const [color,setColor]=useState({x:120,y:120,hue:190}),[eq,setEq]=useState(Array(10).fill(0)),[preset,setPreset]=useState('默认')
 const [customName,setCustomName]=useState('自定义音效'),[editing,setEditing]=useState(false),[scale,setScale]=useState(0.8)
 const [opening,setOpening]=useState(true),[vocal,setVocal]=useState(false),[accompaniment,setAccompaniment]=useState(50),[micMode,setMicMode]=useState('KTV模式'),[noiseKind,setNoiseKind]=useState('白噪音'),[natureTrack,setNatureTrack]=useState(null)
 const noise=useNoise()
 useEffect(()=>{
  if(window.parent===window)return
  window.parent.postMessage({type:'portfolio:nature-audio',playing:noise.playing},window.location.origin)
  return()=>window.parent.postMessage({type:'portfolio:nature-audio',playing:false},window.location.origin)
 },[noise.playing])
 const [remaining,setRemaining]=useState(10)
 useEffect(()=>{if(!noise.playing)return;const timer=setInterval(()=>setRemaining(t=>Math.max(0,t-1)),1000);return()=>clearInterval(timer)},[noise.playing])
 useEffect(()=>{if(remaining===0&&noise.playing)noise.stop()},[remaining,noise.playing])
 useEffect(()=>{if(!opening)return;const t=setTimeout(()=>setOpening(false),1800);return()=>clearTimeout(t)},[opening])
 useEffect(()=>{
  const stage=document.querySelector('.is-showcase'),intro=stage?.querySelector('.demo-intro'),notes=stage?.querySelector('.demo-notes')
  if(!stage||!intro||!notes)return
  const align=()=>{stage.style.setProperty('--intro-top',(intro.querySelector('h1').getBoundingClientRect().top-notes.getBoundingClientRect().top)+'px');stage.style.setProperty('--notes-left',notes.offsetLeft+'px')}
  const observer=new ResizeObserver(align);observer.observe(stage);observer.observe(intro);observer.observe(notes);align();window.addEventListener('resize',align)
  return()=>{observer.disconnect();window.removeEventListener('resize',align)}
 },[])
 const timers=useRef([]), reduced=useReducedMotion()
 useEffect(()=>{const resize=()=>setScale(Math.min((window.innerWidth-44)/456,(window.innerHeight-100)/972,0.9));resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[])
 useEffect(()=>{if(screen!=='scan')return;setFound(false);setConnecting(false);const timer=setTimeout(()=>setFound(true),1400);return()=>{clearTimeout(timer);timers.current.forEach(clearTimeout);timers.current=[]}},[screen])
 useEffect(()=>()=>timers.current.forEach(clearTimeout),[])
 const go=(next)=>{if(next!=='nature')noise.stop();setNatureTrack(null);setOpening(false);setEditing(false);setScreen(next)}
 const back=()=>{if(screen==='nature'&&natureTrack){noise.stop();setNatureTrack(null);return}go(['light','eq','mic','nature'].includes(screen)?'device':'home')}
 const connect=()=>{setConnecting(true);timers.current.push(setTimeout(()=>go('device'),750))}
 const resetEq=()=>{setEq(Array(10).fill(0));setPreset('默认')}
 const pickColor=e=>{if(!lamp)return;const r=e.currentTarget.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*240-120,y=(e.clientY-r.top)/r.height*240-120;const length=Math.hypot(x,y);if(length>112){x*=112/length;y*=112/length}setColor({x:x+120,y:y+120,hue:(Math.atan2(y,x)*180/Math.PI+360)%360})}
 const onColorDown=e=>{e.currentTarget.setPointerCapture(e.pointerId);pickColor(e)}
 return <Localized>{(<main className={`demo-stage ${new URLSearchParams(window.location.search).has('embed')?'is-embedded':new URLSearchParams(window.location.search).has('showcase')?'is-showcase':''}`} >
  <header className="demo-brand"><span>VIAUCO</span><span>APP EXPERIENCE / 01</span></header>
  <aside className="demo-intro"><span className="eyebrow">泛歌音响 APP</span><h1>好声音，<br/>随心掌控。</h1><p>从连接到调节，<br/>在屏幕里体验你的声音。</p><nav aria-label="演示页面">{Object.entries(titles).map(([id,title],i)=><button key={id} className={screen===id?'selected':''} onClick={()=>go(id)}><span>0{i+1}</span>{title}<span>↗</span></button>)}</nav><small>交互演示 · 模拟设备连接与参数<br/>设备连接 · EQ · 灯效 · 话筒 · 自然音源</small></aside>
  <div className="phone-space" style={{width:456*scale,height:972*scale}}>
   <div className="phone iphone-pro" aria-label="iPhone Pro 风格演示样机" style={{transform:`scale(${scale})`}}>
    <i className="phone-action"/><i className="phone-volume"/><i className="phone-power"/><div className={`phone-screen ${opening?'showing-launch':''} ${screen==='nature'&&natureTrack?'showing-player':''}`}>
     <div className="dynamic-island" aria-hidden="true"><i/></div><div className="home-indicator" aria-hidden="true"/>
     <AnimatePresence>{opening&&<motion.div className="launch-screen" initial={{opacity:1}} exit={{opacity:0}} transition={{duration:reduced?0:0.2}}>
      <OpeningGlow position="top" src={assets.splash.imgEllipse1} reduced={reduced}/><OpeningGlow position="bottom" src={assets.splash.imgEllipse2} reduced={reduced}/>
      <div className="status"><b>9:41</b><img src={home.imgRightSide} alt="信号、Wi-Fi 与电量"/></div>
      <motion.button className="launch-logo" aria-label="进入首页" onClick={()=>setOpening(false)} initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?0:0.7,delay:reduced?0:0.15}}><img src={assets.splash.imgLogo8001} alt="viauco 泛歌"/></motion.button><motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?0:0.8,delay:reduced?0:0.4}}>泛歌数码，普及好音质</motion.p>
     </motion.div>}</AnimatePresence>
     <AnimatePresence mode="wait" initial={false}>
      <motion.section key={screen} className={`app-screen ${screen==='home'||screen==='device'?'gradient':''} ${screen==='nature'&&natureTrack?'nature-player-screen':''}`} aria-label={titles[screen]} initial={{opacity:0,x:reduced?0:16}} animate={{opacity:1,x:0}} exit={{opacity:0,x:reduced?0:-12}} transition={{duration:reduced?0:0.18}}>
       <div className="status"><b>9:41</b><img src={home.imgRightSide} alt="信号、Wi-Fi 与电量"/></div>
       {screen!=='home'&&<button className="back" aria-label="返回" onClick={back}><Icon name="back"/></button>}
       {screen!=='home'&&screen!=='device'&&!(screen==='nature'&&natureTrack)&&<h2 className="page-title">{titles[screen]}</h2>}
       {screen==='home'&&<>
        <div className="avatar"><img src={home.img1} alt="三生学长头像"/></div>
        <img className="home-settings" src={assets.icons.settings} alt="设置（本轮未开放）"/>
        <div className="welcome"><h2>三生学长</h2><p>泛歌数码，普及好音质</p></div>
        <h3 className="devices-label">我的设备</h3>
        <div className="devices"><button className="device-card" onClick={()=>go('device')}><Product src={home.img202581211}/><strong>viauco H31</strong></button><div className="device-card"><div className="earbuds"><img src={home.imgH22R1} alt="H22 右耳机"/><img src={home.imgH22L1} alt="H22 左耳机"/></div><strong>viauco H22</strong></div></div>
        <button className="add-device" onClick={()=>go('scan')}>添加设备</button>
       </>}
       {screen==='scan'&&<>
        <div className="scan-copy"><h2>正在搜索附近产品...</h2><p>确保你在产品范围内；请开启手机蓝牙，并确保蓝牙设备处于工作状态；Wifi设备处于配网状态；确保设备有电</p></div>
        <div className={`radar ${found?'found':''}`}><img className="radar-art" src={scan.imgProperty19} alt=""/><span className="radar-wave" aria-hidden="true"/><div className="radar-logo"><img src={scan.imgLogo21} alt="泛歌"/></div></div>
        {found&&<motion.button className="found-card" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} onClick={connect} disabled={connecting}><span><Product src={assets.found.img202581211}/>viauco H31</span><b>{connecting?'连接中':'连接'}</b></motion.button>}
       </>}
       {screen==='device'&&<>
        <img className="device-settings" src={device.imgRiSettingsLine} alt="设备设置（本轮未开放）"/>
        <div className="device-hero"><h2>viauco H31</h2><Product/><b>已连接</b></div>
        <div className="features">{features.map(([label,next,icon])=><button key={label} onClick={()=>next&&go(next)} disabled={!next} title={next?label:'本轮演示暂未包含此功能'}><span className="feature-icon"><img src={device[icon]} alt=""/></span><strong>{label}</strong><Icon name="chevron"/></button>)}</div>
       </>}
       {screen==='light'&&<>
        <div className="light-switch"><img src={light.imgEntypoLightUp} alt=""/><strong>氛围灯效</strong><button className={`switch ${lamp?'on':''}`} role="switch" aria-label="氛围灯效" aria-checked={lamp} onClick={()=>setLamp(!lamp)}><img src={light.imgProperty1Default} alt=""/><span/></button></div>
        <div className="light-modes" aria-label="灯效模式">{modes.map(item=><button key={item} aria-pressed={mode===item} className={mode===item?'chosen':''} onClick={()=>setMode(item)}>{item}</button>)}</div>
        <div className="color-wheel" onPointerDown={onColorDown} onPointerMove={e=>e.buttons&&pickColor(e)}><img src={light.img3F72Cbfcf13975299135E697178894B9Compress} alt="灯光颜色色盘"/><button className="color-marker" aria-label="灯光颜色" title="点击或拖动色盘选色；方向键微调" style={{left:color.x,top:color.y,background:lamp?`hsl(${color.hue} 100% 60%)`:'#000'}} onKeyDown={e=>{if(!lamp||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const hue=(color.hue+(['ArrowUp','ArrowRight'].includes(e.key)?5:-5)+360)%360;setColor({hue,x:120+90*Math.cos(hue*Math.PI/180),y:120+90*Math.sin(hue*Math.PI/180)})}}/></div>
        <div className="brightness"><strong>灯光亮度</strong><label><span className="sr-only">灯光亮度</span><input type="range" min="1" max="10" value={brightness} disabled={!lamp} onChange={e=>setBrightness(+e.target.value)}/><output>{brightness}</output></label></div>
       </>}
       {screen==='mic'&&<div className="mic-controls">
        <div className="mic-card mic-toggle"><img src={assets.mic.imgGroup1} alt=""/><strong>消原声</strong><button className={`switch ${vocal?'on':''}`} role="switch" aria-label="消原声" aria-checked={vocal} onClick={()=>setVocal(!vocal)}><img src={light.imgProperty1Default} alt=""/><span/></button></div>
        <div className="mic-card"><h3><img src={assets.mic.imgAkarIconsSoundOn} alt=""/>伴奏音量 <output>{accompaniment}%</output></h3><input aria-label="伴奏音量" type="range" min="0" max="100" value={accompaniment} onChange={e=>setAccompaniment(+e.target.value)}/></div>
        <div className="mic-card mic-presets"><h3><img src={assets.mic.imgGroup} alt=""/>模式选择</h3><div>{['KTV模式','专业模式','男变女模式','女变男模式','萝莉模式','魔兽音模式'].map(m=><button key={m} aria-pressed={micMode===m} onClick={()=>setMicMode(m)}>{m}</button>)}</div></div><p className="control-caption">话筒参数演示 · 不采集麦克风声音</p>
       </div>}
       {screen==='nature'&&!natureTrack&&<div className="nature-library"><div className="nature-grid">{natureNames.map((name,i)=><button key={name} aria-label={name} onClick={()=>{setNatureTrack(name);setNoiseKind(name);setRemaining(10);void noise.play(name)}}><div><img className="nature-cover" src={assets.nature['imgFrame'+(111+i)]} alt=""/><span className="nature-count"><img src={assets.player.headphones} alt=""/>{['2.3W','2.0W','1.6W','1.8W','2.1W','1.5W'][i]}</span><small>10秒</small><img className="nature-play-icon" src={assets.nature.img} alt=""/></div><strong>{name}</strong></button>)}</div></div>}
       {screen==='nature'&&natureTrack&&<>
        <img className="player-background" src={natureTrack===natureNames[0]?assets.player.img1:assets.nature['imgFrame'+(111+natureNames.indexOf(natureTrack))]} alt=""/>
        <div className={`player-disc ${noise.playing?'is-playing':''}`} ><img className="disc-ring" src={assets.player.imgEllipse15} alt=""/><img className="disc-cover" src={natureTrack===natureNames[0]?assets.player.imgEllipse17:assets.nature['imgFrame'+(111+natureNames.indexOf(natureTrack))]} alt={natureTrack}/><button aria-label={noise.playing?'暂停白噪音':'播放白噪音'} onClick={()=>{if(noise.playing)noise.stop();else{if(!remaining)setRemaining(10);void noise.play(noiseKind)}}}><img src={noise.playing?assets.player.pause:assets.nature.img} alt=""/></button></div>
        <button className="player-timer" title="10秒试听倒计时" aria-label="重设停止计时为10秒" onClick={()=>{noise.stop();setRemaining(10)}}><img src={assets.player.clock} alt=""/><span>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</span></button>
        {noise.error&&<p className="player-error" role="status">{noise.error}</p>}
       </>}
       {screen==='eq'&&<>
        <div className="eq-presets">{presets.map(([name,img,values],i)=><button key={name} aria-pressed={preset===name} onClick={()=>{setPreset(name);setEq([...values])}}><span className={`preset-art preset-${i}`}><img src={img} alt=""/></span><span>{name}</span></button>)}</div>
        <button className={`eq-custom ${preset==='自定义'?'chosen':''}`} onClick={()=>setPreset('自定义')}><span>＋</span>自定义</button>
        <div className={`eq-editor ${preset==='自定义'?'custom':''}`}>
         <div className="eq-toolbar">{editing?<input aria-label="音效名称" value={customName} maxLength={12} autoFocus onChange={e=>setCustomName(e.target.value)} onBlur={()=>setEditing(false)} onKeyDown={e=>e.key==='Enter'&&setEditing(false)}/>:<strong>{customName||'自定义音效'}</strong>}<div><button aria-label="编辑音效名称" onClick={()=>{setPreset('自定义');setEditing(true)}}><Icon name="edit"/></button><button aria-label="删除自定义音效" onClick={()=>{setCustomName('自定义音效');resetEq()}}><Icon name="delete"/></button><button aria-label="重置均衡器" onClick={resetEq}><Icon name="reset"/></button></div></div>
         <div className="equalizer"><div className="db-labels"><span>+8db</span><span>0db</span><span>-8db</span></div>{frequencies.map((freq,i)=><label key={freq}><input aria-label={`${freq} Hz 增益`} type="range" min="-8" max="8" value={eq[i]} onChange={e=>{setPreset('自定义');setEq(values=>values.map((v,n)=>n===i?+e.target.value:v))}}/><span>{freq}</span><output>{preset==='自定义'?`${eq[i]>0?'+':''}${eq[i]}`:''}</output></label>)}</div>
        </div>
       </>}
      </motion.section>
     </AnimatePresence>
    </div>
   </div>
  </div>
  <aside className="demo-notes"><h2 className="showcase-title">App交互演示</h2><span className="eyebrow">LIVE PREVIEW</span><h2>{titles[screen]}</h2><p>{screen==='home'?'点击 H31 进入控制中心，或添加设备体验连接流程。':screen==='scan'?'扫描片刻后，点击连接进入设备控制。':screen==='device'?'选择 EQ、灯效、话筒或自然音源，体验声音控制。':screen==='mic'?'切换话筒模式，调节伴奏音量和消原声参数。':screen==='nature'?'点击场景试听对应音效，圆形封面可暂停。森林与雷雨为真实录音，其余为合成音效，每段10秒。':screen==='eq'?'选择预设，或拖动十段滑杆自定义音效。':`灯效${lamp?'已开启':'已关闭'} · ${mode} · 亮度 ${brightness}/10`}</p>{screen==='nature'&&natureTrack&&<label className="preview-volume">试听音量 {noise.volume}%<input aria-label="白噪音音量" type="range" min="0" max="100" value={noise.volume} onChange={e=>noise.setVolume(+e.target.value)}/></label>}<span className="note-line"/><p className="demo-disclaimer">按 Figma 原稿还原<br/>设备与话筒参数为模拟，不控制硬件<br/>鸟鸣与雷雨为实录，其余音效为合成</p><button className="restart" onClick={()=>{go('home');setOpening(true);setVocal(false);setAccompaniment(50);setMicMode('KTV模式');setNoiseKind('白噪音');noise.setVolume(25);setLamp(false);setMode('默认');setBrightness(1);setColor({x:120,y:120,hue:190});setCustomName('自定义音效');resetEq()}}>重新体验 ↺</button></aside>
 </main>)}</Localized>
}
createRoot(document.getElementById('app-demo-root')).render(<StrictMode><LanguageProvider><Demo/></LanguageProvider></StrictMode>)
