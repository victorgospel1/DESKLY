"use client";
import { StoreProvider, useStore } from "@/lib/store";
import { InstallProvider } from "@/lib/install";
import { Shell } from "./Shell";
import { Welcome } from "./Welcome";
import { SwRegister } from "./SwRegister";
import { LogoMark } from "./Logo";

function Gate() {
  const { ready, data } = useStore();
  if (!ready)
    return (
      <div className="grid min-h-dvh place-items-center">
        <LogoMark size={56} />
      </div>
    );
  return data.profile ? <Shell /> : <Welcome />;
}

export default function AppRoot() {
  return (
    <InstallProvider>
      <StoreProvider>
        <Gate />
        <SwRegister />
      </StoreProvider>
    </InstallProvider>
  );
}
