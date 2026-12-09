import { AppProviders } from "./app/providers/AppProviders";
import { AppRoutes } from "./app/routes/AppRoutes";
import { SportifyIntro } from "./features/Intro";
import { SportifyChatbot } from "./features/Chatbot";

export default function App() {
  return (
    <AppProviders>
      <SportifyIntro />
      <AppRoutes />
      <SportifyChatbot />
    </AppProviders>
  );
}

