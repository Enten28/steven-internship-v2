"use client";

import AuthModal from "./AuthModal";
import { useAuth } from "./AuthContext";

export default function GlobalAuthModal() {
  const { isAuthModalOpen, closeAuthModal } = useAuth();
  if (!isAuthModalOpen) return null;
  return <AuthModal onClose={closeAuthModal} />;
}