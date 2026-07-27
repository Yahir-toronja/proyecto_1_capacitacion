import Link from "next/link";

export function Footer() {
    const aniodelcaldo = new Date().getFullYear();
    return (
        <footer className="bg-[#006847] text-white">
            <div className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-8">

                    {/* Logo + tagline — ocupa 2 columnas */}
                    <div className="md:col-span-2">
                        <Link
                            href="/"
                            className="inline-block bg-white text-[#006847] font-black px-4 py-2 text-xl tracking-tight select-none mb-4"
                        >
                            RestoCloud
                        </Link>
                        <p className="text-sm text-white/70 leading-relaxed max-w-xs">
                            Reserva mesa en los mejores restaurantes de México. Rápido, fácil y sin complicaciones.
                        </p>
                    </div>

                    {/* Restaurantes */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-white/50">Restaurantes</h3>
                        <ul className="space-y-2 text-sm text-white/70">
                            <li><Link href="/unete" className="hover:text-white transition-colors">Para restaurantes</Link></li>
                            <li><Link href="/unete/registro" className="hover:text-white transition-colors">Registrar mi negocio</Link></li>
                            <li><Link href="/unete/precios" className="hover:text-white transition-colors">Precios</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-white/50">Legal</h3>
                        <ul className="space-y-2 text-sm text-white/70">
                            <li><a href="#" className="hover:text-white transition-colors">Privacidad</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Cookies</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Términos de uso</a></li>
                        </ul>
                    </div>

                    {/* Síguenos */}
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider mb-4 text-white/50">Síguenos</h3>
                        <div className="flex flex-col gap-2 text-sm text-white/70">
                            <a href="#" className="hover:text-white transition-colors">Facebook</a>
                            <a href="#" className="hover:text-white transition-colors">Instagram</a>
                            <a href="#" className="hover:text-white transition-colors">Twitter / X</a>
                        </div>
                    </div>
                   
                </div>

                <div className="mt-12 border-t border-white/20 pt-8">
                    <p className="text-center text-sm text-white/50">
                        &copy; {aniodelcaldo} RestoCloud. Todos los derechos reservados.
                    </p>
                </div>
            </div>
        </footer>
    );
}
