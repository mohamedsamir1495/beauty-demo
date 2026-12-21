import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { categories, image, optionNames, products } from './products.js'
import { FREE_FROM, MAX_QTY, add, defaults, find, money, parseCart, priceOf, setQty, shipping, subtotal } from './cart.js'

const STORE = 'lamsa-cart'
const Cart = createContext()
const inCat = (id) => products.filter((p) => p.cat === id)

const icons = {
  cart: 'M3 4h2l2.4 11h10.2L20 7H6M9 20h.01M17 20h.01',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4z',
  cash: 'M3 7h18v10H3zM12 14a2 2 0 100-4 2 2 0 000 4zM6 10v4M18 10v4',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7.5 4.5S11 4 12 7c1-3 4-4 4.500-2.500S15 7 12 7z',
  back: 'M4 9h11a5 5 0 010 10H8M4 9l4-4M4 9l4 4',
}
const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
)

const onHash = (cb) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const useRoute = () => useSyncExternalStore(onHash, () => window.location.hash.replace(/^#\/?/, ''))

const nav = [['', 'الرئيسية'], ...categories.map((c) => [`category/${c.id}`, c.name]), ['all', 'كل المنتجات']]

function Header({ route }) {
  const { cart } = useContext(Cart)
  const [open, setOpen] = useState(false)
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const active = route.startsWith('product/') ? `category/${find(route.slice(8))?.cat}` : route
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <p className="bg-plum px-2 py-2 text-center text-xs text-white sm:text-sm">
        شحن مجاني للقاهرة والجيزة من <b className="whitespace-nowrap">{money(FREE_FROM)}</b>
      </p>
      <div className="wrap flex flex-wrap items-center justify-between md:h-20">
        <button className="-ms-2 grid size-11 place-items-center rounded-full hover:bg-mist md:hidden" aria-label="القائمة" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <a href="#/" aria-label="لمسة، الرئيسية" className="py-2"><img src="logo.svg" alt="" className="h-12 w-auto md:h-15" /></a>
        <a href="#/cart" aria-label={`السلة، ${count} منتج`} className="relative -me-2 grid size-11 place-items-center rounded-full hover:bg-mist md:order-last">
          <Icon name="cart" />
          {count > 0 && <span className="absolute end-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-rouge px-1 text-xs font-bold text-white">{count}</span>}
        </a>
        <nav id="menu" aria-label="الأقسام" className={`${open ? 'block' : 'hidden'} w-full border-t border-line md:block md:w-auto md:border-0`}>
          <ul className="flex flex-col py-2 md:flex-row md:gap-2">
            {nav.map(([to, name]) => (
              <li key={to}>
                <a href={`#/${to}`} onClick={() => setOpen(false)} aria-current={active === to ? 'page' : undefined}
                  className="flex min-h-11 items-center px-3 decoration-rouge decoration-2 underline-offset-8 hover:underline aria-[current]:font-bold aria-[current]:underline">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

const Price = ({ p, value = priceOf(p), from, className = '' }) => (
  <span className={`mt-1 flex flex-wrap items-baseline gap-x-2 font-bold ${className}`}>
    <span>{from && 'من '}{money(value)}</span>
    {p.old && <del className="text-sm font-normal text-soft">{money(p.old)}</del>}
  </span>
)

const Photo = ({ p, className = '', ...img }) => (
  <span className={`tile relative grid place-items-center overflow-hidden rounded-sm ${className}`} style={{ background: p.tint }}>
    <img src={image(p)} alt="" width="1000" height="1000" className="aspect-square w-full object-contain p-[6%]" {...img} />
    {p.old && <span className="absolute start-2 top-2 rounded-full bg-rouge px-3 py-1 text-xs font-bold text-white">خصم {Math.round((1 - p.price / p.old) * 100)}%</span>}
  </span>
)

const English = ({ p }) => <span lang="en" dir="ltr" className="block text-right text-sm text-soft">{p.en}</span>

const Card = ({ p }) => (
  <a href={`#/product/${p.id}`} className="group flex flex-col">
    <Photo p={p} loading="lazy" />
    <span className="mt-3 block font-bold group-hover:underline">{p.name}</span>
    <English p={p} />
    <Price p={p} from={p.prices} />
  </a>
)

const cols = { 3: 'lead lead-3 md:grid-cols-3', 4: 'md:grid-cols-4', 5: 'lead lead-5 md:grid-cols-4' }
const Grid = ({ items }) => (
  <div className={`grid grid-cols-2 gap-x-4 gap-y-8 ${cols[items.length] ?? ''}`}>
    {items.map((p) => <Card key={p.id} p={p} />)}
  </div>
)

const Section = ({ id }) => (
  <section className="wrap py-8 md:py-10">
    <div className="mb-5 flex items-baseline justify-between gap-4">
      <h2 className="text-3xl sm:text-4xl">{categories.find((c) => c.id === id).name}</h2>
      <a href={`#/category/${id}`} className="py-2 font-bold text-rouge hover:underline">شوف الكل</a>
    </div>
    <Grid items={inCat(id)} />
  </section>
)

const perks = [['truck', 'توصيل لكل مصر'], ['gift', `شحن مجاني للقاهرة والجيزة من ${money(FREE_FROM)}`], ['cash', 'الدفع عند الاستلام'], ['back', 'استرجاع خلال يوم من الاستلام']]

const Home = () => (
  <>
    <section className="on-plum grid bg-plum text-white md:grid-cols-2">
      <img src="images/banners/makeup-flatlay.jpg" alt="روج وماسكارا وفرش مكياج وباليت ألوان على خلفية بيضا" width="960" height="640" className="h-64 w-full object-cover md:order-2 md:h-[34rem]" />
      <div className="flex flex-col items-start justify-center px-4 py-10 sm:px-6 md:ps-[max(1.5rem,calc(100%-34.5rem))] md:pe-12">
        <h1 className="text-4xl leading-snug lg:text-6xl lg:leading-tight">مكياجك وعطرك وعنايتك في مكان واحد</h1>
        <p className="mt-4 max-w-[40ch] text-balance text-lg leading-relaxed text-white/85">اطلب من البيت، واحنا نوصّل لكل مصر، والدفع لما طلبك يوصل.</p>
        <a href="#/all" className="btn mt-8 border-white bg-white text-plum hover:bg-petal">تسوّق المنتجات</a>
      </div>
    </section>
    <div className="pt-6"><Section id="perfumes" /></div>
    <section className="wrap py-8 md:py-10">
      <div className="grid bg-petal md:grid-cols-2">
        <img src="images/banners/pink-blush.jpg" alt="علبة بلاشر وردي بمراية وفرشة مكياج جنب شباك" width="960" height="640" loading="lazy" className="h-64 w-full object-cover md:h-96" />
        <div className="flex flex-col items-start justify-center p-6 md:p-12">
          <h2 className="text-3xl sm:text-4xl">مكياج كل يوم في خمس دقايق</h2>
          <p className="mt-3 max-w-[38ch] leading-relaxed">بودرة تثبّت، ماسكارا تكثّف الرموش، وروج أحمر يكمّل اللوك.</p>
          <a href="#/category/makeup" className="btn btn-main mt-6">تسوّق المكياج</a>
        </div>
      </div>
    </section>
    <Section id="makeup" />
    <Section id="skin-care" />
    <ul className="wrap grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
      {perks.map(([icon, name]) => (
        <li key={name} className="flex flex-col items-center gap-3 text-center text-balance">
          <span className="text-rouge [&>svg]:size-9"><Icon name={icon} /></span>
          {name}
        </li>
      ))}
    </ul>
  </>
)

const Page = ({ title, children, narrow }) => (
  <div className={`wrap py-10 ${narrow ? 'max-w-3xl' : ''}`}>
    <h1 className="mb-8 text-3xl sm:text-4xl">{title}</h1>
    {children}
  </div>
)

const Category = ({ cat }) => (
  <Page title={cat.name}>
    <Grid items={inCat(cat.id)} />
  </Page>
)

const Stepper = ({ qty, onChange, label }) => (
  <div role="group" aria-label={label} className="inline-flex items-center overflow-hidden rounded-sm border border-line bg-white">
    <button type="button" className="size-11 bg-mist text-xl font-bold disabled:opacity-40" aria-label="زوّد الكمية" disabled={qty >= MAX_QTY} onClick={() => onChange(qty + 1)}>+</button>
    <span className="w-11 text-center font-bold" aria-live="polite">{qty}</span>
    <button type="button" className="size-11 bg-mist text-xl font-bold disabled:opacity-40" aria-label="قلّل الكمية" disabled={qty <= 1} onClick={() => onChange(qty - 1)}>−</button>
  </div>
)

function Product({ p }) {
  const { cart, setCart } = useContext(Cart)
  const [chosen, setChosen] = useState(defaults(p))
  const [qty, setQuantity] = useState(1)
  const [added, setAdded] = useState(0)
  useEffect(() => {
    if (!added) return
    const t = setTimeout(() => setAdded(0), 2500)
    return () => clearTimeout(t)
  }, [added])

  const price = priceOf(p, chosen)
  const fee = shipping(price * qty, 'cairo')
  const addToCart = () => {
    setCart(add(cart, { id: p.id, chosen, qty }))
    setAdded(added + 1)
  }
  const buyNow = () => {
    addToCart()
    window.location.hash = '#/cart'
  }
  const others = products.filter((x) => x !== p)
  const related = [...others.filter((x) => x.cat === p.cat), ...others.filter((x) => x.cat !== p.cat)].slice(0, 4)

  return (
    <div className="wrap py-6 md:py-12">
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <Photo p={p} alt={p.name} className="self-start" />
        <div>
          <a href={`#/category/${p.cat}`} className="inline-block py-2 text-soft hover:underline">{categories.find((c) => c.id === p.cat).name}</a>
          <h1 className="mb-1 text-3xl sm:text-4xl">{p.name}</h1>
          <English p={p} />
          <Price p={p} value={price} className="mt-3 text-2xl" />
          <p className="mt-1 text-soft">
            {fee
              ? <>الإجمالي شامل الشحن للقاهرة والجيزة: <b className="text-rouge">{money(price * qty + fee)}</b></>
              : <b className="text-rouge">الإجمالي {money(price * qty)}، والشحن مجاني للقاهرة والجيزة</b>}
          </p>
          <p className="mt-4 max-w-[50ch] leading-relaxed">{p.text}</p>
          <div className="mt-6 grid gap-4">
            {Object.entries(p.options).map(([k, values]) => (
              <label key={k} className="font-bold">{optionNames[k]}
                <select className="field mt-1 font-normal" value={chosen[k]} onChange={(e) => setChosen({ ...chosen, [k]: e.target.value })}>
                  {values.map((v) => <option key={v}>{v}</option>)}
                </select>
              </label>
            ))}
            <div><span className="mb-1 block font-bold">الكمية</span><Stepper qty={qty} onChange={setQuantity} label="الكمية" /></div>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-2 gap-3 border-t border-line bg-white p-3 md:static md:mt-6 md:border-0 md:p-0">
            <button className="btn btn-line px-2" onClick={addToCart}>أضف للسلة</button>
            <button className="btn btn-main px-2" onClick={buyNow}>اشتري الآن</button>
          </div>
        </div>
      </div>
      <section className="mt-16">
        <h2 className="mb-5 text-2xl sm:text-3xl">ممكن يعجبك كمان</h2>
        <Grid items={related} />
      </section>
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-30 text-center">
        {added > 0 && <span className="inline-block rounded-full bg-plum px-6 py-3 font-bold text-white">اتضاف للسلة ✓</span>}
      </div>
    </div>
  )
}

const govs = { cairo: 'القاهرة', giza: 'الجيزة', other: 'محافظة أخرى' }

function CartPage() {
  const { cart, setCart } = useContext(Cart)
  const [gov, setGov] = useState('')
  const dialog = useRef(null)
  const sub = subtotal(cart)
  const fee = shipping(sub, gov)

  if (!cart.length) return (
    <Page title="سلتك فاضية" narrow>
      <p className="mb-6 text-lg text-soft">ضيف أي منتج يعجبك وهتلاقيه هنا.</p>
      <a href="#/all" className="btn btn-main">شوف المنتجات</a>
    </Page>
  )

  const note = gov === 'other' ? 'رسوم الشحن لمحافظتك بتتأكد بعد الطلب.'
    : sub >= FREE_FROM ? 'طلبك مؤهل للشحن المجاني في القاهرة والجيزة.'
    : `فاضل ${money(FREE_FROM - sub)} على الشحن المجاني للقاهرة والجيزة.`

  return (
    <Page title="سلة مشترياتك" narrow>
      <ul className="grid gap-3">
        {cart.map((l, i) => {
          const p = find(l.id)
          return (
            <li key={l.id + Object.values(l.chosen).join()} className="flex gap-4 rounded-sm border border-line bg-white p-3 sm:p-4">
              <img src={image(p)} alt="" width="96" height="96" style={{ background: p.tint }} className="size-20 rounded-sm object-contain p-1 sm:size-24" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <a href={`#/product/${p.id}`} className="font-bold hover:underline">{p.name}</a>
                    <p className="text-sm text-soft">{Object.values(l.chosen).join('، ')}</p>
                  </div>
                  <button className="-me-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-rouge hover:bg-mist" aria-label={`شيل ${p.name}`} onClick={() => setCart(setQty(cart, i, 0))}><Icon name="close" /></button>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <Stepper qty={l.qty} label={`كمية ${p.name}`} onChange={(q) => setCart(setQty(cart, i, q))} />
                  <b>{money(priceOf(p, l.chosen) * l.qty)}</b>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl">بيانات التوصيل</h2>
        {/* Demo: these fields are never stored or sent. */}
        <div className="grid gap-4">
          <label className="font-bold">الاسم الكامل<input className="field mt-1 font-normal" autoComplete="off" /></label>
          <label className="font-bold">رقم الهاتف<input className="field mt-1 text-right font-normal" type="tel" dir="ltr" placeholder="01xxxxxxxxx" autoComplete="off" /></label>
          <fieldset>
            <legend className="mb-1 font-bold">المحافظة</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(govs).map(([k, name]) => (
                <label key={k} className="field flex items-center gap-2 has-checked:border-rouge has-checked:bg-mist max-sm:last:col-span-2">
                  <input type="radio" name="gov" className="size-5 accent-rouge" checked={gov === k} onChange={() => setGov(k)} />{name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="font-bold">العنوان بالتفصيل<textarea className="field mt-1 font-normal" rows="3" placeholder="الشارع، المنطقة، رقم المبنى" autoComplete="off" /></label>
        </div>
      </section>

      <section className="mt-10 rounded-sm border border-line bg-white p-5">
        <dl className="grid grid-cols-2 gap-y-3 [&>dd]:text-end [&>dd]:font-bold">
          <dt>المجموع الفرعي</dt><dd>{money(sub)}</dd>
          <dt>رسوم الشحن</dt><dd>{fee === null ? (gov ? 'تتأكد بعد الطلب' : 'اختار المحافظة') : fee ? money(fee) : 'مجاني'}</dd>
          <dt className="border-t border-line pt-3 text-xl font-bold">الإجمالي</dt>
          <dd className="border-t border-line pt-3 text-xl text-rouge">{money(sub + (fee ?? 0))}</dd>
        </dl>
        <p className="mt-4 text-sm text-soft">{note}</p>
        {gov !== 'other' && <progress className="mt-2 h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-rouge [&::-webkit-progress-bar]:bg-mist [&::-webkit-progress-value]:bg-rouge" max={FREE_FROM} value={Math.min(sub, FREE_FROM)} aria-label="التقدم للشحن المجاني" />}
        <button className="btn btn-main mt-5 w-full" onClick={() => dialog.current.showModal()}>تأكيد الطلب</button>
        <p className="mt-3 text-center text-sm text-soft">الدفع عند الاستلام فقط</p>
      </section>

      <dialog ref={dialog} aria-labelledby="test-title" className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-sm bg-white p-6 text-center text-ink backdrop:bg-plum/60">
        <h2 id="test-title" className="text-2xl">دي رسالة تجريبية</h2>
        <p className="my-4 leading-relaxed">الموقع ده نسخة تجريبية. مفيش طلب اتسجل، ومفيش بيانات اتبعتت.</p>
        <button className="btn btn-main w-full" onClick={() => dialog.current.close()}>تمام</button>
      </dialog>
    </Page>
  )
}

const pages = {
  about: ['احنا مين', [
    ['لمسة بتفرق', 'لمسة متجر تجميل مصري بيجمع العطور والمكياج والعناية بالبشرة في مكان واحد، عشان اختيارك يبقى أسهل.'],
    ['بنقدم إيه', 'عطور من ماركات معروفة، ومكياج لكل يوم وللسهرات، ومنتجات عناية للبشرة والجسم، والتوصيل لكل محافظات مصر.'],
  ]],
  refund: ['سياسة الاسترداد', [
    ['المدة', 'تقدر تطلب استرجاع أو استبدال خلال يوم واحد من استلام الطلب.'],
    ['الشروط', 'المنتج يكون مقفول في عبوته الأصلية، سليم، ومش مستخدم. منتجات التجميل المفتوحة مش بترجع عشان سلامة الكل.'],
    ['الحالات المقبولة', 'منتج غلط، عبوة مكسورة أو بتسرّب، أو عيب في المنتج نفسه.'],
  ]],
  terms: ['شروط الخدمة', [
    ['التوصيل', `بنوصل لكل محافظات مصر. الشحن مجاني للقاهرة والجيزة من ${money(FREE_FROM)}، وباقي المحافظات رسومها بتتأكد بعد الطلب.`],
    ['الدفع', 'الدفع عند الاستلام فقط.'],
    ['الاسترجاع', 'خلال يوم واحد من الاستلام حسب سياسة الاسترداد.'],
  ]],
}

const TextPage = ({ page: [title, parts] }) => (
  <Page title={title} narrow>
    {parts.map(([h, t]) => (
      <section key={h} className="mb-8">
        <h2 className="mb-2 text-xl">{h}</h2>
        <p className="max-w-[60ch] text-lg leading-relaxed">{t}</p>
      </section>
    ))}
  </Page>
)

const Footer = ({ buyBar }) => (
  <footer className={`bg-plum pt-10 text-center text-white/85 md:pb-10 ${buyBar ? 'pb-28' : 'pb-10'}`}>
    <img src="logo-light.svg" alt="لمسة" className="mx-auto mb-4 h-16 w-auto" />
    <nav aria-label="لينكات تهمك" className="wrap flex flex-wrap justify-center gap-x-6">
      {Object.entries(pages).map(([k, [title]]) => <a key={k} href={`#/${k}`} className="py-3 hover:text-white hover:underline">{title}</a>)}
    </nav>
    <p className="mt-4 px-4 text-sm">نسخة تجريبية من لمسة. مفيش طلبات حقيقية.</p>
  </footer>
)

function resolve(route) {
  const [kind, id] = route.split('/')
  if (!route) return ['لمسة', <Home />]
  if (route === 'all') return ['كل المنتجات', <><h1 className="wrap pt-10 text-3xl sm:text-4xl">كل المنتجات</h1>{categories.map((c) => <Section key={c.id} id={c.id} />)}</>]
  if (route === 'cart') return ['السلة', <CartPage />]
  if (Object.hasOwn(pages, route)) return [pages[route][0], <TextPage page={pages[route]} />]
  const cat = kind === 'category' && categories.find((c) => c.id === id)
  if (cat) return [cat.name, <Category cat={cat} />]
  const p = kind === 'product' && find(id)
  if (p) return [p.name, <Product key={p.id} p={p} />]
  return ['الصفحة مش موجودة', <Page title="الصفحة مش موجودة" narrow><a href="#/" className="btn btn-main">ارجع للرئيسية</a></Page>]
}

export default function App() {
  const route = useRoute()
  const [cart, setCart] = useState(() => parseCart(localStorage.getItem(STORE)))
  useEffect(() => localStorage.setItem(STORE, JSON.stringify(cart)), [cart])
  const [title, page] = resolve(route)
  useEffect(() => {
    document.title = route ? `${title} | لمسة` : title
    window.scrollTo(0, 0)
  }, [route, title])
  return (
    <Cart value={{ cart, setCart }}>
      <Header route={route} />
      <main className="flex-1">{page}</main>
      <Footer buyBar={route.startsWith('product/')} />
    </Cart>
  )
}
