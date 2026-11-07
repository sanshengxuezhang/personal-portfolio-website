import { createPortal } from 'react-dom'
import { createContext, useContext, useEffect, useState, Children, cloneElement, isValidElement } from 'react'
import english from './en.json'
const chinese = { WORK:'精选项目', ABOUT:'关于我', PLAYGROUND:'创意空间', CONTACT:'联系我', Cases:'精选项目', Role:'项目分工', Scroll:'滚动浏览', Audio:'音乐', On:'开', Off:'关', Close:'关闭', 'VISUAL DESIGNER':'视觉设计师', 'Other Projects':'其他项目', 'AI Video':'AI视频', 'TVC/SHORT VIDEO':'TVC/短视频', 'LIVE PREVIEW':'实时预览', 'Interactive portfolio badge':'互动联系工牌', 'APP EXPERIENCE / 01':'APP体验 / 01' }
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const terms = new RegExp(Object.keys(english).filter(s=>s!=='湘ICP备2026048639号-1').sort((a,b)=>b.length-a.length).map(escape).join('|'), 'g')
export function translate(value, language) {
  if (typeof value !== 'string' || !value.trim()) return value
  const normalized = value.replace(/\s+/g,' ').trim()
  if (language === 'cn') return chinese[normalized] ?? value
  return english[normalized] ?? value.replace(terms, key=>english[key])
}
const LanguageContext = createContext({ language:'cn', setLanguage:()=>{} })
export const useLanguage = () => useContext(LanguageContext)
export function ChineseCopy({ children }) {
  return <LanguageContext.Provider value={{ language: 'cn' }}>{children}</LanguageContext.Provider>
}
export function LanguageProvider({children}) {
  const [language,setLanguage] = useState(()=>{try {const value=new URLSearchParams(location.search).get('lang')||localStorage.getItem('portfolio-language');return value==='en'?'en':'cn'}catch{return 'cn'}})
  useEffect(()=>{document.documentElement.lang=language==='en'?'en':'zh-CN';document.documentElement.dataset.language=language;try{localStorage.setItem('portfolio-language',language)}catch{};document.title=location.pathname.includes('app-demo')?(language==='en'?'Viauco App · Interactive Demo':'泛歌 App · 交互演示'):(language==='en'?'Sansheng | Portfolio':'三生作品集 | PORTFOLIO')},[language])
  useEffect(()=>{const receive=e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data?.type==='portfolio-language'&&['cn','en'].includes(e.data.language))setLanguage(e.data.language)};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)},[])
  return <LanguageContext.Provider value={{language,setLanguage}}>{children}</LanguageContext.Provider>
}
// Translate rendered text only. Route keys, asset paths, form values and event handlers stay intact.
function localize(node, language) {
  if(typeof node==='string')return translate(node,language)
  if(Array.isArray(node))return node.map(child=>localize(child,language))
  if(node?.$$typeof === Symbol.for('react.portal')) return createPortal(localize(node.children, language), node.containerInfo, node.key)
  if(!isValidElement(node) || node.props.lang === "en")return node
  const props={}
  for(const key of ['title','alt','aria-label','placeholder'])if(typeof node.props[key]==='string')props[key]=translate(node.props[key],language)
  if(node.props.children!==undefined)props.children=Children.map(node.props.children, child=>localize(child,language))
  return cloneElement(node,props)
}
export function Localized({children}) {const {language}=useLanguage();return localize(children,language)}
export function LanguageToggle({ className = '' }) {
  const { language, setLanguage } = useLanguage()
  const nextLanguage = language === 'cn' ? 'en' : 'cn'

  return (
    <button
      className={`language-toggle ${className}`}
      type="button"
      aria-label={language === 'cn' ? '切换英文' : 'Switch to Chinese'}
      onClick={event => {
        event.stopPropagation()
        setLanguage(nextLanguage)
      }}
    >
      <span lang={nextLanguage === 'en' ? 'en' : 'zh-CN'}>{nextLanguage.toUpperCase()}</span>
    </button>
  )
}
