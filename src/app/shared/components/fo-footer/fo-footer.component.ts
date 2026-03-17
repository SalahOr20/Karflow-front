import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-angular';

@Component({
  selector: 'app-fo-footer',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <footer class="bg-gray-900 text-white" id="contact">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <!-- Brand -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center">
                <span class="text-white font-extrabold text-sm">K</span>
              </div>
              <span class="text-xl font-extrabold text-white">KarFlow</span>
            </div>
            <p class="text-sm text-gray-400 leading-relaxed mb-6">
              La plateforme de location de voitures au Maroc. Comparez, reservez et partez en toute serenite.
            </p>
            <div class="flex items-center gap-3">
              <a href="#" class="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-all duration-200">
                <lucide-icon [img]="FacebookIcon" [size]="16"></lucide-icon>
              </a>
              <a href="#" class="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 hover:bg-sky-500 hover:text-white transition-all duration-200">
                <lucide-icon [img]="TwitterIcon" [size]="16"></lucide-icon>
              </a>
              <a href="#" class="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 hover:bg-pink-600 hover:text-white transition-all duration-200">
                <lucide-icon [img]="InstagramIcon" [size]="16"></lucide-icon>
              </a>
              <a href="#" class="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-gray-400 hover:bg-blue-700 hover:text-white transition-all duration-200">
                <lucide-icon [img]="LinkedinIcon" [size]="16"></lucide-icon>
              </a>
            </div>
          </div>

          <!-- Navigation -->
          <div>
            <h4 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Navigation</h4>
            <ul class="space-y-3">
              <li><a routerLink="/" class="text-sm text-gray-400 hover:text-white transition-colors">Accueil</a></li>
              <li><a routerLink="/search" class="text-sm text-gray-400 hover:text-white transition-colors">Rechercher un vehicule</a></li>
              <li><a href="#how-it-works" class="text-sm text-gray-400 hover:text-white transition-colors">Comment ca marche</a></li>
              <li><a href="#cities" class="text-sm text-gray-400 hover:text-white transition-colors">Villes populaires</a></li>
            </ul>
          </div>

          <!-- Support -->
          <div>
            <h4 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Support</h4>
            <ul class="space-y-3">
              <li><a href="#" class="text-sm text-gray-400 hover:text-white transition-colors">Centre d'aide</a></li>
              <li><a href="#" class="text-sm text-gray-400 hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#" class="text-sm text-gray-400 hover:text-white transition-colors">Conditions d'utilisation</a></li>
              <li><a href="#" class="text-sm text-gray-400 hover:text-white transition-colors">Politique de confidentialite</a></li>
            </ul>
          </div>

          <!-- Contact -->
          <div>
            <h4 class="text-sm font-bold uppercase tracking-wider text-white mb-4">Contact</h4>
            <ul class="space-y-3">
              <li class="flex items-center gap-3 text-sm text-gray-400">
                <lucide-icon [img]="MailIcon" [size]="16" class="text-gray-500 shrink-0"></lucide-icon>
                contact&#64;karflow.ma
              </li>
              <li class="flex items-center gap-3 text-sm text-gray-400">
                <lucide-icon [img]="PhoneIcon" [size]="16" class="text-gray-500 shrink-0"></lucide-icon>
                +212 5 22 00 00 00
              </li>
              <li class="flex items-start gap-3 text-sm text-gray-400">
                <lucide-icon [img]="MapPinIcon" [size]="16" class="text-gray-500 shrink-0 mt-0.5"></lucide-icon>
                Casablanca, Maroc
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="border-t border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p class="text-xs text-gray-500">&copy; 2026 KarFlow. Tous droits reserves.</p>
          <div class="flex items-center gap-6">
            <a href="#" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Conditions</a>
            <a href="#" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Confidentialite</a>
            <a href="#" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FoFooterComponent {
  FacebookIcon = Facebook; TwitterIcon = Twitter; InstagramIcon = Instagram; LinkedinIcon = Linkedin;
  MailIcon = Mail; PhoneIcon = Phone; MapPinIcon = MapPin;
}
