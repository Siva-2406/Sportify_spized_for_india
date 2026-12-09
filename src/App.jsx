import { AppProviders } from "./app/providers/AppProviders";
import { AppRoutes } from "./app/routes/AppRoutes";
import { SportifyIntro } from "./features/Intro";

export default function App() {
  return (
    <AppProviders>
      <SportifyIntro />
      <AppRoutes />
    </AppProviders>
  );
}
