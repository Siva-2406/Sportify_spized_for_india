const DEFAULT_SUGGESTIONS = [
  { id: "explore-sports", label: "Explore All 15 Sports", prompt: "Show me all 15 sports available on DISEK – Spized for India." },
  { id: "find-sportswear", label: "Find Sportswear", prompt: "Help me find popular custom sportswear products across Cricket, Kabaddi, and Football." },
  { id: "how-3d-works", label: "How Does 3D Customization Work?", prompt: "How does the 3D customization studio work step by step?" },
  { id: "upload-logo", label: "Upload My Team Logo", prompt: "How do I upload my team logo and place it on a jersey?" },
  { id: "check-prices", label: "Check Product Prices", prompt: "What are the jersey prices in INR and custom name/number charges?" },
  { id: "track-order", label: "Track My Order", prompt: "Where is my order? How can I track my order status?" },
  { id: "bulk-orders", label: "Bulk Team Orders", prompt: "I want to enquire about bulk team jerseys for a squad." },
  { id: "contact-support", label: "Contact Support", prompt: "How can I contact DISEK – Spized for India support or submit an enquiry?" }
];

export function QuickSuggestions({ suggestions = DEFAULT_SUGGESTIONS, onSelect, disabled = false }) {
  const list = suggestions?.length ? suggestions : DEFAULT_SUGGESTIONS;
  return (
    <div className="dk-suggestions" role="group" aria-label="Quick topic suggestions">
      {list.map((item) => (
        <button
          key={item.id}
          type="button"
          className="dk-suggestion-btn"
          disabled={disabled}
          onClick={() => onSelect(item)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
