import React from 'react';
import { Car, Phone, Mail, MapPin, Plus, Home, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Car className="h-8 w-8 text-white" />
              <span className="text-2xl font-bold">Cabsee</span>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              Votre plateforme de covoiturage au Sénégal. Voyagez ensemble, économisez et rencontrez de nouvelles personnes.
            </p>
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-3">Devenez chauffeur</h3>
              <p className="text-gray-300 mb-4">
                Proposez vos trajets et gagnez de l'argent en aidant d'autres voyageurs à se déplacer.
              </p>
              <Link
                to="/driver"
                className="inline-flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-200"
              >
                <Plus className="h-4 w-4" />
                <span>Commencer maintenant</span>
              </Link>
            </div>
          </div>

          {/* Contact Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contactez-nous</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <a 
                  href="tel:+221771938864" 
                  className="text-gray-300 hover:text-white transition-colors duration-200"
                >
                  +221 77 193 88 64
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <a 
                  href="mailto:contact@cabsee.com" 
                  className="text-gray-300 hover:text-white transition-colors duration-200"
                >
                  contact@cabsee.com
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <span className="text-gray-300">Dakar, Sénégal</span>
              </div>
            </div>
          </div>

          {/* Quick Links Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liens rapides</h3>
            <div className="space-y-3">
              <Link 
                to="/" 
                className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200"
              >
                <Home className="h-5 w-5 text-gray-400" />
                <span>Accueil</span>
              </Link>
              <Link 
                to="/driver" 
                className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200"
              >
                <Plus className="h-5 w-5 text-gray-400" />
                <span>Devenir chauffeur</span>
              </Link>
              <Link 
                to="/auth" 
                className="flex items-center space-x-3 text-gray-300 hover:text-white transition-colors duration-200"
              >
                <LogIn className="h-5 w-5 text-gray-400" />
                <span>Connexion</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 Cabsee. Tous droits réservés.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                Conditions d'utilisation
              </a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                Politique de confidentialité
              </a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors duration-200">
                Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;