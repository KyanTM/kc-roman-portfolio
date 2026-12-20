// De productiebuild kan 1050ms als 1.05s schrijven.
export function milliseconden(element, token) {
  const tijd = getComputedStyle(element).getPropertyValue(token).trim()
  return parseFloat(tijd) * (tijd.endsWith('ms') ? 1 : 1000)
}
