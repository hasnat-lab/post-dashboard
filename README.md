# Post Dashboard

A React dashboard for listing posts, creating new posts, editing post titles and
bodies, and deleting posts. The dashboard also displays the ID of the most
recently deleted post.

## Run locally

```sh
npm install
npm run dev
```

## API behavior

The dashboard currently uses
[JSONPlaceholder](https://jsonplaceholder.typicode.com/posts) as its API. It is
a demo service: create, edit, and delete requests return simulated success
responses, but changes are not persisted by the service after a page refresh.
Use a persistent posts API if changes need to be retained between visits.
