import { Field, Text, Textarea } from '@chakra-ui/react';
import { MAX_NAME_LENGTH } from '../constants/constants';

type NameFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
};

const NameField = ({ label, value, onChange, invalid }: NameFieldProps) => (
  <Field.Root invalid={invalid}>
    <Field.Label>{label}</Field.Label>
    <Textarea
      autoresize
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
          e.preventDefault();
        }
      }}
    />
    <Text
      alignSelf="flex-end"
      color={value.length > MAX_NAME_LENGTH ? 'red.500' : 'fg.muted'}
      fontSize="sm"
    >
      {value.length} / {MAX_NAME_LENGTH}文字
    </Text>
  </Field.Root>
);

export default NameField;
