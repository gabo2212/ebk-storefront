import { Route, Routes } from "react-router-dom";
import { DeckShell } from "./deckShell";
import { livrableSlideIndex } from "./presentation/slideMeta";
import { PresentationDeck } from "./presentation/PresentationDeck";
import { RedirectToSlide } from "./RedirectToSlide";
import { StoreShell } from "./storeShell";
import { Missing } from "./pages/Missing";
import { CartPage } from "./pages/store/CartPage";
import { CheckoutPage } from "./pages/store/CheckoutPage";
import { OrderDetailPage } from "./pages/store/OrderDetailPage";
import { OrdersPage } from "./pages/store/OrdersPage";
import { ProductPage } from "./pages/store/ProductPage";
import { StoreHome } from "./pages/store/StoreHome";

export function App() {
  return (
    <Routes>
      <Route element={<DeckShell />}>
        <Route path="/presentation" element={<PresentationDeck />} />
      </Route>
      <Route element={<StoreShell />}>
        <Route index element={<StoreHome />} />
        <Route path="product/:productId" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:orderId" element={<OrderDetailPage />} />
        <Route path="carte" element={<RedirectToSlide slide={livrableSlideIndex.carte} />} />
        <Route path="diagramme" element={<RedirectToSlide slide={livrableSlideIndex.diagramme} />} />
        <Route path="parcours" element={<RedirectToSlide slide={livrableSlideIndex.parcours} />} />
        <Route path="contrats" element={<RedirectToSlide slide={livrableSlideIndex.contrats} />} />
        <Route path="module" element={<RedirectToSlide slide={livrableSlideIndex.module} />} />
        <Route path="tests" element={<RedirectToSlide slide={livrableSlideIndex.tests} />} />
        <Route path="remplacement" element={<RedirectToSlide slide={livrableSlideIndex.remplacement} />} />
        <Route path="*" element={<Missing />} />
      </Route>
    </Routes>
  );
}