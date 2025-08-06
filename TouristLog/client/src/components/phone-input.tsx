import { forwardRef } from "react";
import { Input } from "@/components/ui/input";

interface PhoneInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ value = "", onChange, ...props }, ref) => {
    const formatPhoneNumber = (phoneNumber: string) => {
      // Remove all non-numeric characters
      const cleaned = phoneNumber.replace(/\D/g, '');
      
      // Limit to 11 digits (1 + 10 for US format)
      const truncated = cleaned.slice(0, 11);
      
      // Format based on length
      if (truncated.length === 0) return '';
      if (truncated.length <= 3) return truncated;
      if (truncated.length <= 6) return `${truncated.slice(0, 3)}-${truncated.slice(3)}`;
      if (truncated.length <= 10) return `${truncated.slice(0, 3)}-${truncated.slice(3, 6)}-${truncated.slice(6)}`;
      
      // Handle 11 digits (with country code)
      return `+${truncated[0]} ${truncated.slice(1, 4)}-${truncated.slice(4, 7)}-${truncated.slice(7)}`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formatted = formatPhoneNumber(e.target.value);
      
      // Create a new event with the formatted value
      const newEvent = {
        ...e,
        target: {
          ...e.target,
          value: formatted
        }
      };
      
      onChange?.(newEvent as React.ChangeEvent<HTMLInputElement>);
    };

    return (
      <Input
        {...props}
        ref={ref}
        type="tel"
        value={formatPhoneNumber(value)}
        onChange={handleChange}
        placeholder="123-456-7890"
      />
    );
  }
);

PhoneInput.displayName = "PhoneInput";

export { PhoneInput };