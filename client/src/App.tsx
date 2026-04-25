import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import FundWallet from "./pages/FundWallet";
import Airtime from "./pages/services/Airtime";
import Data from "./pages/services/Data";
import Electricity from "./pages/services/Electricity";
import Waec from "./pages/services/Waec";
import Jamb from "./pages/services/Jamb";
import Cable from "./pages/services/Cable";
import Transactions from "./pages/Transactions";
import EbookStore from "./pages/EbookStore";
import AdminPanel from "./pages/AdminPanel";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/fund-wallet" component={FundWallet} />
      <Route path="/services/airtime" component={Airtime} />
      <Route path="/services/data" component={Data} />
      <Route path="/services/electricity" component={Electricity} />
      <Route path="/services/waec" component={Waec} />
      <Route path="/services/jamb" component={Jamb} />
      <Route path="/services/cable" component={Cable} />
      <Route path="/transactions" component={Transactions} />
      <Route path="/ebook-store" component={EbookStore} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
