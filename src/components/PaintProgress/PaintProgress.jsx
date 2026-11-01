import { useEffect, useRef, useState } from 'react'
import styles from './PaintProgress.module.css'
import portrait from './portraitPaths.json'

const PORTRAIT = '/卡片/卡片.webp'
export default function PaintProgress({ progress, failed, onDone }) {
  const canvasRef = useRef(null)
  const progressRef = useRef(progress)
  const doneRef = useRef(onDone)
  progressRef.current = progress
  doneRef.current = onDone
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let cancelled = false, frame = 0
    const image = new Image()
    image.src = PORTRAIT
    image.onload = () => {
      if (cancelled) return
      const canvas = canvasRef.current
      const {width,height,regions}=portrait
      canvas.width=width*2;canvas.height=height*2
      const ctx=canvas.getContext('2d');ctx.scale(2,2)
      const shapes=regions.map(region=>{const path=new Path2D();for(const points of region.paths){path.moveTo(...points[0]);for(const p of points.slice(1))path.lineTo(...p);path.closePath()}return {...region,path}})
      const outlines=shapes.filter(s=>s.area>70)
      const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
      setReady(true)
      function pencil(shape,amount){
        ctx.strokeStyle='#9b9488';ctx.lineWidth=.65;ctx.lineCap='round'
        const count=shape.paths.reduce((sum,p)=>sum+p.length,0);let left=count*amount
        for(const points of shape.paths){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length&&left>0;i++,left--)ctx.lineTo(...points[i]);ctx.stroke();if(left<=0)break}
      }
      function color(shape,amount){
        if(amount<=0)return
        ctx.save();ctx.clip(shape.path,'evenodd');ctx.strokeStyle=shape.color;ctx.lineWidth=7;ctx.lineCap='round'
        const [x,y,x2,y2]=shape.bounds,rows=Math.ceil((y2-y)/4)+1,drawn=rows*amount
        for(let row=0;row<drawn;row++){const part=Math.min(1,drawn-row),reverse=row%2,from=reverse?x2+3:x-3,to=reverse?x-3:x2+3;ctx.beginPath();ctx.moveTo(from,y+row*4);ctx.lineTo(from+(to-from)*part,y+row*4+1);ctx.stroke()}
        ctx.restore()
      }
      const draw=now=>{
        if(cancelled)return
        const elapsed=now-start,target=typeof progressRef.current==='number'?Math.max(0,Math.min(1,progressRef.current/100)):Math.min(.9,elapsed/12000)
        const shown=Math.min(target,reduced?1:elapsed/3600)
        ctx.clearRect(0,0,width,height);ctx.fillStyle='#080808';ctx.fillRect(0,0,width,height)
        const sketch=Math.min(1,shown/.25)*outlines.length
        outlines.forEach((shape,i)=>{if(i<sketch)pencil(shape,Math.min(1,sketch-i))})
        const painted=Math.max(0,Math.min(1,(shown-.25)/.68))*shapes.length
        shapes.forEach((shape,i)=>{if(i<painted)color(shape,Math.min(1,painted-i))})
        // The final glaze restores the original anti-aliased linework and exact colors.
        if(shown>.93){ctx.globalAlpha=(shown-.93)/.07;ctx.drawImage(image,0,0,width,height);ctx.globalAlpha=1}
        if(shown>=1){doneRef.current?.();return}
        frame=requestAnimationFrame(draw)
      }
      frame=requestAnimationFrame(draw)
    }
    image.onerror=()=>{if(!cancelled)doneRef.current?.()}
    return()=>{cancelled=true;cancelAnimationFrame(frame);image.onload=null;image.onerror=null}
  },[])
  return <div className={styles.wrap}>
    <div className={`${styles.sheet} ${ready?styles.sheetReady:''}`}><div className={styles.host}><canvas ref={canvasRef} aria-label="人物卡片逐笔绘制" role="img"/></div></div>
    <span className={styles.label} role="progressbar" aria-label="首页视频加载进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress??undefined}>{failed?'视频加载失败，可直接进入作品':progress===null?'正在缓冲视频':`${progress}%`}</span>
  </div>
}
