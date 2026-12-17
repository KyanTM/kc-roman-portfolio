import { legMozaiek } from './mozaiek'

self.onmessage = ({ data: { beeld, opties } }) => {
  try {
    const m = legMozaiek(beeld, { ...opties, stap: (v) => self.postMessage({ stap: v }) })
    self.postMessage({ mozaiek: m }, [m.steen.buffer])
  } catch (e) {
    self.postMessage({ fout: String(e) })
  }
}
