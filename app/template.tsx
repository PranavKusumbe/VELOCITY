'use client'
import {motion} from 'framer-motion'
export default function Template({children}:{children:React.ReactNode}){return <motion.div initial={{opacity:.01}} animate={{opacity:1}} transition={{duration:.32}}>{children}</motion.div>}