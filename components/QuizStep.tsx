'use client';

interface QuizStepProps {
  title: string;
  description?: string;
  type: 'multiselect' | 'singleselect';
  options: string[];
  selectedValues: string[];
  onChange: (selected: string[]) => void;
}

export default function QuizStep({
  title,
  description,
  type,
  options,
  selectedValues,
  onChange,
}: QuizStepProps) {
  const handleToggle = (option: string) => {
    if (type === 'multiselect') {
      if (selectedValues.includes(option)) {
        onChange(selectedValues.filter(v => v !== option));
      } else {
        onChange([...selectedValues, option]);
      }
    } else {
      onChange([option]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-2 text-white">{title}</h2>
      {description && <p className="text-gray-400 mb-6">{description}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map(option => (
          <button
            key={option}
            onClick={() => handleToggle(option)}
            className={`px-4 py-3 rounded-lg font-medium transition-all duration-200 border-2 ${
              selectedValues.includes(option)
                ? 'border-red-500 bg-red-600/20 text-white'
                : 'border-gray-700 bg-gray-800/50 text-gray-300 hover:border-gray-600 hover:bg-gray-800'
            }`}
          >
            {option}
            {type === 'multiselect' && selectedValues.includes(option) && (
              <span className="ml-2">✓</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
