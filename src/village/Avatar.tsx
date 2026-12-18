import { asset } from '../assets'

const portraits = ['fox', 'rabbit', 'carol', 'dancer', 'academy/cards']
const crops = ['48% 26%', '50% 24%', '54% 26%', '46% 22%', '50% 84%']
export default function Avatar({ avatar }: { avatar: number }) {
  const i = portraits[avatar] ? avatar : 0
  return (
    <span
      aria-hidden="true"
      className="village-avatar"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        aspectRatio: 1,
        borderRadius: '50%',
        backgroundImage: 'url(' + asset('/' + portraits[i] + '.webp') + ')',
        backgroundSize: i === 4 ? '405% 270%' : '238% auto',
        backgroundPosition: crops[i],
      }}
    />
  )
}
