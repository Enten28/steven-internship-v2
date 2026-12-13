"use client";


import AuthModal from "./AuthModal";
import { useAuth } from "./AuthContext";


export default function GlobalAuthModal() {
  const { authModalOpen, closeAuthModal } = useAuth();
  if (!authModalOpen) return null;
  return <AuthModal onClose={closeAuthModal} />;
}