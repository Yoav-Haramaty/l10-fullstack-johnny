// The kitchen: only the chef knows what is in each dish.
// GET /?dish=1..3  ->  JSON order slip. No secrets and no personal data live here.

const DISHES = {
  1: {
    dish: "בקלאווה",
    from: "איסטנבול",
    nuts: true,
    answer: "כן, יש בה פיסטוקים בין שכבות הבצק.",
  },
  2: {
    dish: "פיצה מרגריטה",
    from: "נאפולי",
    nuts: false,
    answer: "לא, אין בה אגוזים. רק בצק, עגבניות, מוצרלה ובזיליקום.",
  },
  3: {
    dish: "מקרון",
    from: "פריז",
    nuts: true,
    answer: "כן, וזה לא נראה לעין: הבצק עשוי מקמח שקדים.",
  },
};

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  // The menu is public, so any dining room may read the answer.
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "no-store",
};

const slip = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: HEADERS });

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: HEADERS });
    }
    if (request.method !== "GET") {
      return slip({ error: "המטבח מקבל רק שאלות (GET)." }, 405);
    }

    const id = new URL(request.url).searchParams.get("dish");
    if (id === null) {
      return slip({ kitchen: "המטבח של ג'וני פתוח", ask: "?dish=1, ?dish=2, ?dish=3" });
    }
    if (!Object.hasOwn(DISHES, id)) {
      return slip({ error: "אין מנה כזאת בתפריט. אפשר לשאול על 1, 2 או 3." }, 404);
    }
    return slip(DISHES[id]);
  },
};
