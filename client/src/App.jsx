import { AppProviders } from "./app/providers/AppProviders";
import { AppRoutes } from "./app/routes/AppRoutes";
import { SportifyChatbot } from "./features/Chatbot/components/SportifyChatbot";

export default function App() {
  return (
    <AppProviders>
      <AppRoutes />
      <SportifyChatbot />
    </AppProviders>
  );
}