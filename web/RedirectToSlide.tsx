import { Navigate } from "react-router-dom";

export function RedirectToSlide({ slide }: { slide: number }) {
  return <Navigate to={`/presentation?slide=${slide}`} replace />;
}