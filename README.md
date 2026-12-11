# Doctors Investing Club · by Legacy Capital

Landing de Doctors Investing Club, el club privado de médicos que invierten en Baja California.
Next.js (App Router), desplegada en Vercel: https://docinvestmentclub.vercel.app

## Desarrollo

```bash
npm install
npm run dev
```

## Imágenes

Sube cada imagen a `public/img/` con su nombre exacto (ver doc 08 del Drive). La página la detecta sola y
reemplaza el diseño de respaldo; Vercel la sirve optimizada en AVIF/WebP.

`hero-movil.jpg`, `hero-escritorio.jpg`, `guardia.jpg`, `fran-retrato.jpg`, `logo-oscuro.png`,
`persona-cirujano.jpg`, `persona-dentista.jpg`, `persona-especialista.jpg`, `persona-joven.jpg`, `persona-senior.jpg`,
`conferencia.jpg`, `visita-obra.jpg`, `cena-club.jpg`, `tarjeta-membresia.png`, `og-compartir.jpg`.

## Formulario de admisión

`POST /api/solicitud` valida, guarda en Supabase (`public.dic_solicitudes` vía la función `dic_registrar_solicitud`)
y avisa por correo. Variables en Vercel:

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Proyecto de Supabase |
| `DIC_RPC_SECRET` | Secreto que valida la función de Supabase |
| `LEADS_NOTIFY_EMAIL` | Correo que recibe cada solicitud |
| `RESEND_API_KEY`, `LEADS_FROM_EMAIL` | (Opcional) envío por Resend; si no existe se usa FormSubmit |
| `NEXT_PUBLIC_META_PIXEL_ID`, `META_CAPI_TOKEN`, `META_CAPI_TEST_CODE` | (Opcional) Meta Pixel + Conversions API |
| `PERMITIR_INDEXACION` | `0` para ocultar de buscadores |
