import { useParams } from "@solidjs/router";
import { createSignal, onMount } from "solid-js";
import { API_URL } from "~/lib/api";

export default function PhpSitePage() {
  const [iframeUrl, setIframeUrl] = createSignal(null);
  const params = useParams();
  const subdomain = params.subdomain;
  const site = params.site;

  onMount(async () => {
    const token = localStorage.getItem("token");
    setIframeUrl(`${API_URL}/api/php-site/asesor/${subdomain}/${site}?token=${token}`);
  });

  return (
    <div class="w-full h-screen flex flex-col">
      <header class="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div class="text-lg font-semibold">Escuela: {subdomain}</div>
        <div class="text-sm text-gray-600">Sitio: {site}</div>
      </header>

      <main class="flex-1">
        <iframe
          src={iframeUrl()}
          class="w-full h-full block"
          style={{ border: "0" }}
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
          title={`Sitio ${site} - ${subdomain}`}
        />
      </main>
    </div>
  );
}