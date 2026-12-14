import type { Metadata } from "next"
import { ProfilePage } from "@/components/profile/profile-page"

export const metadata: Metadata = { title: "Profil et données" }

export default function Profil() {
  return <ProfilePage />
}
