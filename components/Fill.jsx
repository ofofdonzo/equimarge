import { Fragment } from 'react';

// Texte avec des {repères} remplacés par un lien ou un mot en gras : <Fill text="Écrivez à {email}" email={<a …/>} />
export default function Fill({ text, ...values }) {
  return text.split(/\{(\w+)\}/).map((part, i) => <Fragment key={i}>{i % 2 ? values[part] : part}</Fragment>);
}
