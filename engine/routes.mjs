// Feed-forward paths, then delayed edge (source, destination). OP numbers 1–6.
// Shared prefixes branch, shared suffixes sum. Unused operators are carriers.
const diagrams = [
  '6543 21 66', '6543 21 22', '654 321 66', '654 321 46',
  '65 43 21 66', '65 43 21 56', '653 43 21 66', '653 43 21 44',
  '653 43 21 22', '64 54 321 33', '64 54 321 66', '63 53 43 21 22',
  '63 53 43 21 66', '643 543 21 66', '643 543 21 22', '651 431 21 66',
  '651 431 21 22', '6541 31 21 33', '65 64 321 66', '64 54 32 31 33',
  '65 64 32 31 33', '65 64 63 21 66', '65 64 32 66', '65 64 63 66',
  '65 64 66', '64 54 32 66', '64 54 32 33', '543 21 55',
  '65 43 66', '543 55', '65 66', '66'
]

export function route(number) {
  const paths = diagrams[number - 1].split(' ')
  const [from, to] = [...paths.pop()].map(Number)
  const inputs = Array.from({length: 7}, () => [])
  const carriers = new Set([1, 2, 3, 4, 5, 6])
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      const source = Number(path[i - 1])
      const list = inputs[path[i]]
      if (!list.includes(source)) list.push(source)
      carriers.delete(source)
    }
  }
  return { inputs, carriers: [...carriers], from, to }
}
