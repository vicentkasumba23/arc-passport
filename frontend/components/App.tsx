"use client";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "./ConnectButton";

const ADDR = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0") as `0x${string}`;
const ABI = [
  { name: "mint", type: "function", stateMutability: "nonpayable", inputs: [{ name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "theme", type: "uint8" }, { name: "skills", type: "string" }], outputs: [] },
  { name: "update", type: "function", stateMutability: "nonpayable", inputs: [{ name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "theme", type: "uint8" }, { name: "skills", type: "string" }], outputs: [] },
  { name: "getPassport", type: "function", stateMutability: "view", inputs: [{ name: "u", type: "address" }], outputs: [{ type: "tuple", components: [{ name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "theme", type: "uint8" }, { name: "skills", type: "string" }, { name: "mintedAt", type: "uint256" }, { name: "updatedAt", type: "uint256" }, { name: "exists", type: "bool" }] }] },
  { name: "hasPassport", type: "function", stateMutability: "view", inputs: [{ name: "u", type: "address" }], outputs: [{ type: "bool" }] },
  { name: "totalPassports", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;
const fmt = (a: string) => `${a.slice(0,6)}...${a.slice(-4)}`;
const THEMES = [
  "from-indigo-500 to-purple-600", "from-cyan-500 to-blue-600", "from-emerald-500 to-green-600",
  "from-rose-500 to-pink-600", "from-amber-500 to-orange-600", "from-slate-600 to-gray-800",
];

export default function App() {
  const { address, isConnected } = useAccount();
  const [lookup, setLookup] = useState("");
  const [form, setForm] = useState({ displayName: "", bio: "", avatar: "", theme: 0, skills: "" });
  const { data: total, refetch: rTotal } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalPassports" });
  const { data: mine, refetch: rMine } = useReadContract({ address: ADDR, abi: ABI, functionName: "getPassport", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: looked, refetch: rLook } = useReadContract({ address: ADDR, abi: ABI, functionName: "getPassport", args: lookup.startsWith("0x") && lookup.length === 42 ? [lookup as `0x${string}`] : undefined, query: { enabled: lookup.length === 42 } });
  const { writeContract, data: txHash, isPending, reset } = useWriteContract();
  const { isSuccess, isLoading: isConfirming } = useWaitForTransactionReceipt({ hash: txHash, query: { enabled: !!txHash } });
  useEffect(() => { if(!isSuccess) return; rTotal(); rMine(); rLook(); reset(); }, [isSuccess]); // eslint-disable-line
  useEffect(() => { if(mine?.exists) setForm({ displayName: mine.displayName, bio: mine.bio, avatar: mine.avatar, theme: mine.theme, skills: mine.skills }); }, [mine?.exists]); // eslint-disable-line
  const busy = isPending || isConfirming;
  const has = mine?.exists;

  function Card({ p }: { p: any }) {
    return (
      <div className={`rounded-2xl p-6 bg-gradient-to-br ${THEMES[p.theme] ?? THEMES[0]} shadow-xl`}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-3xl overflow-hidden">{p.avatar ? <img src={p.avatar} alt="" className="w-full h-full object-cover" onError={(e)=>{(e.target as HTMLImageElement).style.display='none';}} /> : "🪪"}</div>
          <div><div className="text-2xl font-black text-white">{p.displayName}</div><div className="text-xs text-white/70 uppercase tracking-widest">Arc Passport</div></div>
        </div>
        {p.bio && <p className="text-sm text-white/90 mt-4">{p.bio}</p>}
        {p.skills && <div className="flex flex-wrap gap-1 mt-3">{p.skills.split(",").map((s:string,i:number)=><span key={i} className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">{s.trim()}</span>)}</div>}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3"><span className="text-2xl">🪪</span><span className="font-bold text-lg">Arc Passport</span><span className="text-xs bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded-full">{total?.toString() ?? "0"} minted</span></div>
        <ConnectButton />
      </header>
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8 space-y-6">
        <div className="text-center"><h1 className="text-4xl font-extrabold bg-gradient-to-br from-purple-400 to-indigo-500 bg-clip-text text-transparent">Your Passport 🪪</h1><p className="text-gray-400 text-sm mt-1">One on-chain identity for Arc</p></div>
        {busy && <div className="text-center text-sm text-purple-400 bg-purple-500/10 border border-purple-500/20 rounded-xl py-3 animate-pulse">{isPending ? "Confirm in wallet..." : "Processing..."}</div>}
        {has && <Card p={mine} />}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold">{has ? "Edit Passport" : "Mint Passport"}</h2>
          <div className="space-y-1"><label className="text-xs text-gray-500 uppercase tracking-wider">Display Name</label><input value={form.displayName} onChange={e=>setForm(f=>({...f,displayName:e.target.value}))} placeholder="satoshi" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500" /></div>
          <div className="space-y-1"><label className="text-xs text-gray-500 uppercase tracking-wider">Bio</label><input value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} placeholder="Building on Arc" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500" /></div>
          <div className="space-y-1"><label className="text-xs text-gray-500 uppercase tracking-wider">Avatar URL (optional)</label><input value={form.avatar} onChange={e=>setForm(f=>({...f,avatar:e.target.value}))} placeholder="https://..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500" /></div>
          <div className="space-y-1"><label className="text-xs text-gray-500 uppercase tracking-wider">Skills (comma separated)</label><input value={form.skills} onChange={e=>setForm(f=>({...f,skills:e.target.value}))} placeholder="Solidity, Design, DeFi" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500" /></div>
          <div className="space-y-1"><label className="text-xs text-gray-500 uppercase tracking-wider">Theme</label><div className="flex gap-2">{THEMES.map((th,i)=><button key={i} onClick={()=>setForm(f=>({...f,theme:i}))} className={`w-10 h-10 rounded-full bg-gradient-to-br ${th} ${form.theme===i?"ring-2 ring-white":""}`} />)}</div></div>
          <button onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:has?"update":"mint",args:[form.displayName,form.bio,form.avatar,form.theme,form.skills]})} disabled={!isConnected||busy||!form.displayName} className="w-full py-3 font-bold rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:opacity-90 disabled:opacity-40">{busy?"...":has?"Update Passport":"Mint Passport 🪪"}</button>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 space-y-3">
          <label className="text-xs text-gray-500 uppercase tracking-wider">Look up a passport</label>
          <input value={lookup} onChange={e=>setLookup(e.target.value)} placeholder="0x address" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none" />
          {looked?.exists ? <Card p={looked} /> : lookup.length === 42 ? <p className="text-center text-gray-600 text-sm">No passport for {fmt(lookup)}</p> : null}
        </div>
      </main>
      <footer className="border-t border-gray-800 py-4 text-center text-gray-600 text-xs">Built on <a href="https://arc.network" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Arc Network</a></footer>
    </div>
  );
}
