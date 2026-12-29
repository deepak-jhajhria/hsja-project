"use client";
import {useId,useState,type ComponentPropsWithoutRef} from "react";
import {Eye,EyeOff} from "lucide-react";
type Props=Omit<ComponentPropsWithoutRef<"input">,"type">&{label:string};
export function PasswordField({label,id,className,disabled,...props}:Props){
 const generatedId=useId();const inputId=id??generatedId;
 const [visible,setVisible]=useState(false);
 return <div className="hsja-password-field" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setVisible(false);}}><label htmlFor={inputId} className="block text-sm font-medium">{label}</label><div className="hsja-password-control"><input {...props} id={inputId} type={visible?"text":"password"} disabled={disabled} className={className}/><button type="button" disabled={disabled} aria-label={`${visible?"Hide":"Show"} ${label.toLowerCase()}`} aria-controls={inputId} onPointerDown={event=>event.preventDefault()} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18} aria-hidden="true"/>:<Eye size={18} aria-hidden="true"/>}</button></div></div>;
}
