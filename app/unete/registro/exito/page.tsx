import Link from "next/link";

export default function ExitoPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-10 h-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900">¡Solicitud enviada!</h1>
        <p className="text-gray-600 text-lg">
          Hemos recibido los datos de tu restaurante. Nuestro equipo está revisando tu solicitud y muy pronto nos pondremos en contacto contigo para darte acceso a tu panel de administración.
        </p>
        <div className="pt-8">
          <Link
            href="/"
            className="inline-block bg-[#da3743] hover:bg-[#b02a33] text-white font-semibold px-8 py-3 rounded-sm transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
