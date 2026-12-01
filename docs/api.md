# API

The Dashy UI uses a small JSON API, which you can also script against.

There's no authentication, the same as the UI. Requests that change data are rejected when a
browser marks them as coming from another website (CSRF protection). Command-line clients like
`curl` don't send those markers and aren't affected.

## Endpoints

| Method and path | Body / result |
|---|---|
| `GET /api/dashboard` | All groups and apps |
| `POST /api/groups` · `PUT /api/groups/:id` | `{ name }` |
| `DELETE /api/groups/:id` | Deletes the group and its apps |
| `POST /api/apps` · `PUT /api/apps/:id` | `{ groupId, name, url, description?, icon?, statusCheck?, checkMethod? }` |
| `DELETE /api/apps/:id` | Deletes the app |
| `PUT /api/order` | `{ groups?: [id…], apps?: { [groupId]: [id…] } }` |
| `GET /api/status` | `{ [appId]: { up, code?, ms?, error?, checkedAt } }` |
| `POST /api/icons` | Multipart upload, field `file`, returns `{ id }` |
| `POST /api/icons/fetch` | `{ url }`, downloads the image and returns `{ id }` |
| `GET /icons/:id` | A stored icon |

## Field values

- `icon` is `{ "type": "lucide", "value": "server" }` or `{ "type": "image", "value": "<id from /api/icons>" }`.
- `checkMethod` is `"HEAD"` (default) or `"GET"`.
- `statusCheck` defaults to `true`.

Invalid input returns `400` with a list of problems in `data.issues`. Unknown ids return `404`.

## Example

Add a group, fetch a logo, and add an app with it:

```bash
DASHY=http://localhost:3000

GROUP=$(curl -s -H 'content-type: application/json' \
  -d '{"name":"Media"}' $DASHY/api/groups | jq -r .id)

ICON=$(curl -s -H 'content-type: application/json' \
  -d '{"url":"https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/jellyfin.svg"}' \
  $DASHY/api/icons/fetch | jq -r .id)

curl -s -H 'content-type: application/json' $DASHY/api/apps -d "{
  \"groupId\": \"$GROUP\",
  \"name\": \"Jellyfin\",
  \"url\": \"http://192.168.1.10:8096\",
  \"description\": \"Movies & TV\",
  \"icon\": { \"type\": \"image\", \"value\": \"$ICON\" }
}"
```
