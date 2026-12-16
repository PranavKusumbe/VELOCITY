'use client'
import {useState} from 'react'
import {ArrowDown,ChevronLeft,ChevronRight} from 'lucide-react'
import {AnimatePresence,motion} from 'framer-motion'
import {getImageProps} from 'next/image'
import Photo from '../media/Photo'
import Action from '../ui/Action'
import Title from '../motion/Title'
const shots=['launch','city','alpine']
const source=(src:string)=>getImageProps({src:'/images/'+src+'.webp',alt:'Titanium silver V1 on a mountain pass at dusk',fill:true,sizes:'100vw',quality:95,loading:'eager',fetchPriority:'high'}).props
export default function Hero(){const [n,choose]=useState(0)
 return <section className="hero">
 <AnimatePresence initial={false}><motion.div className="absolute inset-0" key={n} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.55}}>{n===0?<picture><source media="(max-aspect-ratio: 1/1)" srcSet={source('portrait').srcSet} sizes="100vw"/><img {...source('launch')} className="object-cover"/></picture>:<Photo id={shots[n]} alt={n===1?'V1 in the city at night':'V1 on an alpine road'}/>}</motion.div></AnimatePresence>
 <div className={'shade s'+n}/>
 <div className="heroTitle"><Title>VELOCITY V1</Title><motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.35}}>Performance. Redefined.</motion.p></div>
 <div className="actions"><a className="pill" href="#explore">Explore V1 <ArrowDown size={16}/></a><Action href="/configure">Configure yours</Action></div>
 <a href="#explore" className="scroll"><ArrowDown size={17}/>Scroll to explore</a>
 <div className="slider"><span aria-live="polite">0{n+1} <b>/</b> 03</span><button aria-label="Previous photograph" onClick={()=>choose((n+2)%3)}><ChevronLeft/></button><button aria-label="Next photograph" onClick={()=>choose((n+1)%3)}><ChevronRight/></button></div>
 </section>
}