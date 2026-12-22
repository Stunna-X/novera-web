import TextField from "../ui/TextField";

export default function DateTimeField({
  label,
  value = "",
  onChange,
  error,
  className = "",
}) {
  const [dateValue = "", timeValue = ""] = String(value).split("|");

  function updateValue(date, time) {
    onChange(date || time ? `${date}|${time}` : "");
  }

  return (
    <div className={className}>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={`${label} date`}
          value={dateValue}
          onChange={(event) =>
            updateValue(event.target.value, timeValue)
          }
          placeholder="DD/MM/YYYY"
          inputMode="numeric"
          maxLength={10}
          error={error}
        />

        <TextField
          label={`${label} time`}
          type="time"
          value={timeValue}
          onChange={(event) =>
            updateValue(dateValue, event.target.value)
          }
        />
      </div>
    </div>
  );
}