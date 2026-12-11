import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import AuthLayout from "@/layouts/AuthLayout";
import Button from "@/components/common/Button/Button";
import Input from "@/components/common/Input/Input";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { registerUser } from "@/services/auth.service";
import { registerSchema } from "./registerSchema";
import useAuth from "@/hooks/useAuth";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("farmer");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema), defaultValues: { role: "farmer" } });
  const navigate = useNavigate();
  const { fetchCurrentUser } = useAuth();
  const onSubmit = async (data) => { try { await registerUser({ ...data, role }); await fetchCurrentUser(); toast.success("Account created"); navigate("/"); } catch (err) { toast.error(err.response?.data?.message || "Registration failed"); } };
  return <AuthLayout title="Build your farmer profile" subtitle="Join a trusted community for crops, mandi prices and direct connections."><div className="space-y-5"><GoogleSignInButton role={role} label="Sign up with Google"/><div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200"/><span>OR</span><span className="h-px flex-1 bg-slate-200"/></div><form onSubmit={handleSubmit(onSubmit)} className="space-y-4"><Input label="Full name" {...register("fullName")} error={errors.fullName?.message}/><Input label="Phone number" {...register("phone")} error={errors.phone?.message}/><Input label="Email" {...register("email")} error={errors.email?.message}/><div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-1"><button type="button" onClick={()=>setRole("farmer")} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold ${role==="farmer"?"bg-white text-green-700 shadow-sm":"text-slate-500"}`}>Farmer</button><button type="button" onClick={()=>setRole("buyer")} className={`rounded-lg px-3 py-2.5 text-sm font-extrabold ${role==="buyer"?"bg-white text-green-700 shadow-sm":"text-slate-500"}`}>Buyer</button></div><div className="relative"><Input label="Password" type={showPassword?"text":"password"} {...register("password")} error={errors.password?.message}/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-10 rounded-lg p-2 text-slate-400 hover:bg-slate-100">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div><Button type="submit" loading={isSubmitting}>Create account</Button></form><p className="text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-extrabold text-green-700">Login</Link></p></div></AuthLayout>;
}
