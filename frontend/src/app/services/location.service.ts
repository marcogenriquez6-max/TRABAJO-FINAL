import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Country {
  code: string;
  name: string;
  flag: string;
}

export interface Department {
  code: string;
  name: string;
}

export interface City {
  code: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class LocationService {
  private countriesCache = signal<Country[]>([]);
  private departmentsCache = new Map<string, Department[]>();
  private citiesCache = new Map<string, City[]>();

  constructor(private http: HttpClient) {}

  getCountries(): Observable<Country[]> {
    if (this.countriesCache().length > 0) {
      return new Observable(obs => { obs.next(this.countriesCache()); obs.complete(); });
    }
    return this.http.get<any[]>('https://restcountries.com/v3.1/all?fields=name,cca2,flag').pipe(
      map(data => {
        const countries = data
          .map(c => ({ code: c.cca2, name: c.name.common, flag: c.flag }))
          .sort((a, b) => a.name.localeCompare(b.name));
        this.countriesCache.set(countries);
        return countries;
      })
    );
  }

  searchCountries(query: string): Country[] {
    const q = query.toLowerCase();
    return this.countriesCache().filter(c =>
      c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }

  getDepartments(countryCode: string): Observable<Department[]> {
    const cached = this.departmentsCache.get(countryCode);
    if (cached) {
      return new Observable(obs => { obs.next(cached); obs.complete(); });
    }
    return this.http.get<any[]>(`https://api.worldbank.org/v2/country/${countryCode}/region?format=json`).pipe(
      map(() => {
        const depts: Department[] = [];
        const mockRegions: Record<string, Department[]> = {
          BO: [
            { code: 'BO-C', name: 'Chuquisaca' },
            { code: 'BO-H', name: 'Cochabamba' },
            { code: 'BO-B', name: 'El Beni' },
            { code: 'BO-L', name: 'La Paz' },
            { code: 'BO-O', name: 'Oruro' },
            { code: 'BO-N', name: 'Pando' },
            { code: 'BO-P', name: 'Potosí' },
            { code: 'BO-S', name: 'Santa Cruz' },
            { code: 'BO-T', name: 'Tarija' },
          ],
          AR: [
            { code: 'AR-B', name: 'Buenos Aires' },
            { code: 'AR-C', name: 'Ciudad Autónoma de Buenos Aires' },
            { code: 'AR-K', name: 'Catamarca' },
            { code: 'AR-H', name: 'Chaco' },
            { code: 'AR-U', name: 'Chubut' },
            { code: 'AR-X', name: 'Córdoba' },
            { code: 'AR-W', name: 'Corrientes' },
            { code: 'AR-E', name: 'Entre Ríos' },
            { code: 'AR-P', name: 'Formosa' },
            { code: 'AR-Y', name: 'Jujuy' },
            { code: 'AR-L', name: 'La Pampa' },
            { code: 'AR-F', name: 'La Rioja' },
            { code: 'AR-M', name: 'Mendoza' },
            { code: 'AR-N', name: 'Misiones' },
            { code: 'AR-Q', name: 'Neuquén' },
            { code: 'AR-R', name: 'Río Negro' },
            { code: 'AR-A', name: 'Salta' },
            { code: 'AR-J', name: 'San Juan' },
            { code: 'AR-D', name: 'San Luis' },
            { code: 'AR-Z', name: 'Santa Cruz' },
            { code: 'AR-S', name: 'Santa Fe' },
            { code: 'AR-G', name: 'Santiago del Estero' },
            { code: 'AR-V', name: 'Tierra del Fuego' },
            { code: 'AR-T', name: 'Tucumán' },
          ],
          PE: [
            { code: 'PE-AMA', name: 'Amazonas' },
            { code: 'PE-ANC', name: 'Áncash' },
            { code: 'PE-APU', name: 'Apurímac' },
            { code: 'PE-ARE', name: 'Arequipa' },
            { code: 'PE-AYA', name: 'Ayacucho' },
            { code: 'PE-CAJ', name: 'Cajamarca' },
            { code: 'PE-CAL', name: 'Callao' },
            { code: 'PE-CUS', name: 'Cusco' },
            { code: 'PE-HUV', name: 'Huancavelica' },
            { code: 'PE-HUC', name: 'Huánuco' },
            { code: 'PE-ICA', name: 'Ica' },
            { code: 'PE-JUN', name: 'Junín' },
            { code: 'PE-LAL', name: 'La Libertad' },
            { code: 'PE-LAM', name: 'Lambayeque' },
            { code: 'PE-LIM', name: 'Lima' },
            { code: 'PE-LOR', name: 'Loreto' },
            { code: 'PE-MDD', name: 'Madre de Dios' },
            { code: 'PE-MOQ', name: 'Moquegua' },
            { code: 'PE-PAS', name: 'Pasco' },
            { code: 'PE-PIU', name: 'Piura' },
            { code: 'PE-PUN', name: 'Puno' },
            { code: 'PE-SAM', name: 'San Martín' },
            { code: 'PE-TAC', name: 'Tacna' },
            { code: 'PE-TUM', name: 'Tumbes' },
            { code: 'PE-UCA', name: 'Ucayali' },
          ],
        };
        const regions = mockRegions[countryCode] || [
          { code: `${countryCode}-1`, name: 'Región 1' },
          { code: `${countryCode}-2`, name: 'Región 2' },
        ];
        this.departmentsCache.set(countryCode, regions);
        return regions;
      })
    );
  }

  getCities(countryCode: string, departmentCode: string): Observable<City[]> {
    const key = `${countryCode}-${departmentCode}`;
    const cached = this.citiesCache.get(key);
    if (cached) {
      return new Observable(obs => { obs.next(cached); obs.complete(); });
    }
    return this.http.get<any[]>(`https://api.worldbank.org/v2/country/${countryCode}/city?format=json`).pipe(
      map(() => {
        const mockCities: Record<string, City[]> = {
          'BO-S': [
            { code: 'BO-S-SCZ', name: 'Santa Cruz de la Sierra' },
            { code: 'BO-S-MON', name: 'Montero' },
            { code: 'BO-S-WAR', name: 'Warnes' },
            { code: 'BO-S-CAM', name: 'Camiri' },
            { code: 'BO-S-VIL', name: 'Villamontes' },
            { code: 'BO-S-YAC', name: 'Yacuíba' },
            { code: 'BO-S-SJU', name: 'San José de Chiquitos' },
            { code: 'BO-S-SIG', name: 'Samaipata' },
            { code: 'BO-S-ROB', name: 'Roboré' },
            { code: 'BO-S-PTO', name: 'Puerto Suárez' },
          ],
          'BO-L': [
            { code: 'BO-L-LPA', name: 'La Paz' },
            { code: 'BO-L-ELT', name: 'El Alto' },
            { code: 'BO-L-VIA', name: 'Viacha' },
            { code: 'BO-L-ACH', name: 'Achacachi' },
            { code: 'BO-L-COR', name: 'Coroico' },
          ],
          'BO-C': [
            { code: 'BO-C-SUC', name: 'Sucre' },
            { code: 'BO-C-MON', name: 'Monteagudo' },
            { code: 'BO-C-PAD', name: 'Padilla' },
          ],
          'BO-H': [
            { code: 'BO-H-CBA', name: 'Cochabamba' },
            { code: 'BO-H-QUI', name: 'Quillacollo' },
            { code: 'BO-H-SAC', name: 'Sacaba' },
            { code: 'BO-H-PUN', name: 'Punata' },
            { code: 'BO-H-CLV', name: 'Cliza' },
          ],
        };
        const cities = mockCities[key] || [
          { code: `${key}-1`, name: 'Ciudad Principal' },
          { code: `${key}-2`, name: 'Ciudad Secundaria' },
        ];
        this.citiesCache.set(key, cities);
        return cities;
      })
    );
  }
}
