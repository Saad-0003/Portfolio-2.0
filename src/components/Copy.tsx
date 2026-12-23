"use client"
import { Copy as CopyIcon } from "lucide-react"
import { toast } from "sonner"
import { useState } from "react"

export function Copy({email}:{email?:string}){
  const [manual,setManual]=useState("")
  const label=email?"Copy email":"Copy link"
  return <span className="copy">
    <button aria-label={label} onClick={async()=>{
      const value=email ?? location.href
      try{
        await navigator.clipboard.writeText(value)
        setManual("")
        toast.success(email?"Email copied":"Link copied")
      }catch{
        setManual(value)
        toast.error("Copy unavailable. Copy the selected text manually.")
      }
    }}>{!email && label}<CopyIcon size={16}/></button>
    {manual && <input name="copy-value" autoComplete="off" spellCheck={false} readOnly aria-label={email?"Email address":"Project URL"} value={manual}
      ref={el=>{if(el){el.focus();el.select()}}} onBlur={()=>setManual("")}/>}
  </span>
}
