import { useId } from "react";

import { cn } from "../../utils/cn";

const COUNTRY_CODES = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CR CU CV CW CX CY CZ
DE DJ DK DM DO DZ
EC EE EG EH ER ES ET
FI FJ FK FM FO FR
GA GB GD GE GF GG GI GL GM GN GP GQ GR GS GT GU GW GY
HK HM HN HR HT HU
ID IE IL IM IN IO IQ IR IS IT
JE JM JO JP
KE KG KH KI KM KN KP KR KW KY KZ
LA LB LC LI LK LR LS LT LU LV LY
MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ
OM
PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA
RE RO RS RU RW
SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ
UA UG UM US UY UZ
VA VC VE VG VI VN VU
WF WS
YE YT
ZA ZM ZW
`.trim().split(/\s+/);

const DISPLAY_NAMES = new Intl.DisplayNames(["en"], {
  type: "region",
});

const COUNTRIES = COUNTRY_CODES
  .map((code) => ({
    code,
    name: DISPLAY_NAMES.of(code),
  }))
  .filter((country) => country.name && country.name !== country.code)
  .sort((a, b) => a.name.localeCompare(b.name));

export default function CountryField({
  id,
  label = "Country",
  value = "",
  onChange,
  error,
  hint,
  required = false,
  className,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helpId = `${inputId}-help`;

  const hasExistingValue =
    value && !COUNTRIES.some((country) => country.name === value);

  return (
    <label htmlFor={inputId} className={cn("block", className)}>
      <span className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-200">
        {label}
        {required && <span className="text-emerald-300">*</span>}
      </span>

      <select
        id={inputId}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? helpId : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-slate-950/60 px-4 text-sm text-white outline-none transition focus:ring-4",
          error
            ? "border-rose-400/60 focus:border-rose-300 focus:ring-rose-400/10"
            : "border-slate-700/80 focus:border-emerald-400/70 focus:ring-emerald-400/10",
        )}
        {...props}
      >
        <option value="" className="bg-slate-950">
          Select a country
        </option>

        {hasExistingValue && (
          <option value={value} className="bg-slate-950">
            {value}
          </option>
        )}

        {COUNTRIES.map((country) => (
          <option
            key={country.code}
            value={country.name}
            className="bg-slate-950"
          >
            {country.name}
          </option>
        ))}
      </select>

      {(error || hint) && (
        <span
          id={helpId}
          className={cn(
            "mt-2 block text-xs",
            error ? "text-rose-300" : "text-slate-500",
          )}
        >
          {error || hint}
        </span>
      )}
    </label>
  );
}
