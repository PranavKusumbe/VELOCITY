'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {AnimatePresence,motion,MotionConfig} from 'framer-motion'
import {ArrowUpRight,Menu,X} from 'lucide-react'
import {useState,useEffect,useRef} from 'react'
const pages=['Overview','Design','Experience','Configure']
export default function Shell({children}:{children:React.ReactNode}){
 const path=usePathname(),[open,toggle]=useState(false),[solid,set]=useState(false),menu=useRef<HTMLButtonElement>(null)
 useEffect(()=>{function scroll(){set(scrollY>40)}scroll();window.addEventListener('scroll',scroll);return()=>window.removeEventListener('scroll',scroll)},[])
 useEffect(()=>{toggle(false)},[path])
 const links=pages.map((item,i)=>{
 const href=i?'/'+item.toLowerCase():'/'
 return <Link key={item} onClick={()=>toggle(false)} aria-current={path===href?'page':undefined} href={href}>{item}{i===3?<ArrowUpRight size={16}/>:path===href&&<motion.i layoutId="active"/>}</Link>})
 return <MotionConfig reducedMotion="user" transition={{duration:.38,ease:[.2,.7,.3,1]}}>
 <header className={solid||open||path==='/configure'?'solid':''} onKeyDown={e=>{if(e.key==='Escape'){toggle(false);menu.current?.focus()}}}>
 <Link className="brand" href="/" onClick={()=>toggle(false)}><svg width="37" viewBox="0 0 50 32" aria-hidden><path fill="currentColor" d="M0 2h10l11 23L41 2h9L25 31h-9zM16 2h19L22 17z"/></svg>VELOCITY</Link>
 <nav>{links.slice(0,3)}</nav>{links[3]}<button className="menu" aria-expanded={open} aria-label="Menu" ref={menu} onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button>
 <AnimatePresence>{open&&<motion.div className="drawer" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>{links}</motion.div>}</AnimatePresence></header>
 <main inert={open}>{children}</main><footer><strong>VELOCITY</strong><span>Unofficial fictional design concept. Vehicle imagery is generated. All specifications and prices are illustrative.</span></footer></MotionConfig>
}