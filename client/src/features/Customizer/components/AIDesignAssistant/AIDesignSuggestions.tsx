interface AIDesignSuggestionsProps {
  disabled?: boolean;
  onSelectPrompt: (prompt: string) => void;
}

const QUICK_DESIGN_PROMPTS = [
  {
    id: "pro-team",
    label: "Pro Club Navy & Yellow",
    prompt:
      "Design a pro club jersey in deep navy with vibrant yellow side stripes, crisp white collar, athletic fit, and clean white team lettering"
  },
  {
    id: "modern-minimal",
    label: "Modern Minimalist Design",
    prompt:
      "Make a modern minimalist solid navy blue jersey with crisp white collar, cuffs, and subtle slim athletic fit"
  },
  {
    id: "gradient-sports",
    label: "Gradient Sports Jersey",
    prompt:
      "Create a dynamic gradient jersey blending royal blue into electric sky cyan with diagonal accent highlights and dry-fit fabric"
  },
  {
    id: "black-gold",
    label: "Premium Black and Gold",
    prompt:
      "Style a premium matte black jersey with metallic gold speedlines pattern, gold collar, and gold cuffs"
  },
  {
    id: "tri-band",
    label: "Bold Tri-Band Racing",
    prompt:
      "Apply a bold tri-band athletic theme with navy blue, crisp white, and bright yellow accents on lightweight breathable fabric"
  },
  {
    id: "futuristic",
    label: "Futuristic Sports Design",
    prompt:
      "Create a futuristic esports-inspired honeycomb jersey in deep charcoal and electric yellow with mesh breathable panels"
  },
  {
    id: "college-tournament",
    label: "College Tournament Jersey",
    prompt:
      "Design a bold college tournament jersey in crimson red and white diagonal stripes with V-neck collar and number 10 on the back"
  },
  {
    id: "custom-team",
    label: "Custom Team Design",
    prompt:
      "Update this kit with dark forest green body, white sleeves, geometric pattern, and team name CHENNAI TITANS"
  }
];

export function AIDesignSuggestions({
  disabled = false,
  onSelectPrompt
}: AIDesignSuggestionsProps) {
  return (
    <div className="cust-field">
      <span className="cust-field-label">Quick Design Prompts</span>
      <div className="cust-ai-chip-grid">
        {QUICK_DESIGN_PROMPTS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="cust-ai-chip"
            disabled={disabled}
            onClick={() => onSelectPrompt(item.prompt)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
