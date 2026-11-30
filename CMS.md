# SKYPC CMS — Local foundation

## What is live now
- Prisma + SQLite database (`prisma/dev.db` locally)
- Auth.js admin login
- Protected `/admin` CMS dashboard
- Homepage Manager (draft / publish)
- Media Library (local `/uploads`)
- Services Manager (Add / Update / Delete) wired to public homepage + `/services`
- Categories Manager (Add / Update / Delete)
- FAQs Manager (Add / Update / Delete) wired to public `/faqs`
- Media Library (Upload / Update alt / Delete)
- Bookings inbox (status update + Delete)
- Legacy localStorage desk moved to `/admin/legacy`
- Public website design unchanged

## Local setup
```bash
npm install
npm run db:setup
npm run dev
```

Open: http://127.0.0.1:3000/admin/login

Default admin (change after first login):
- Email: `admin@skypc.in`
- Password: `Skypc@Admin123`

## Hosting note
This project is set up for **local / your own server** with SQLite.
Uploaded images are saved under `public/uploads/` on the same machine.
Vercel deploy is not part of the current plan.

## Homepage Builder
- URL: `/admin/homepage`
- Visual editor with site-like device preview
- Drag-and-drop reorder for sections, slides and steps
- Pan / zoom canvas (drag empty area, Space+drag, Ctrl+wheel, Fit/Reset)
- Add / update / delete sections
- Hero slides + steps with media picker
- Extra blocks: promo banner, CTA
- Save draft / Publish to live site

## Media Library
- URL: `/admin/media`
- Upload JPG / PNG / WebP / GIF (max 5 MB)
- Edit alt text, copy URL, delete
- Homepage Manager can choose images from the library

## Services
- URL: `/admin/services`
- Create / edit / publish / archive / delete
- Image from Media Library
- Published + available rows rebuild the public service cards

## FAQs / Categories
- `/admin/faqs` — full CRUD, published rows feed `/faqs`
- `/admin/categories` — full CRUD for service grouping

## Next sprints
1. Blog / Locations modules
2. Controlled page builder
