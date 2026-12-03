import kendi from "./assets/crafts/kendi melikan.png";
import kuali from "./assets/crafts/kuali tanah.png";
import vas from "./assets/crafts/vas glasir bayat.png";
import keramik from "./assets/crafts/set cangkir bayat.png";
import guci from "./assets/crafts/guci ukir mayong.png";
import pot from "./assets/crafts/pot relief mayong.png";

export interface Craft {
  id: string;
  name: string;
  category: "Gerabah" | "Keramik" | "Terakota";
  functionType: "Peralatan Rumah" | "Dekorasi" | "Taman";
  region: string;
  desc: string;
  technique: string;
  artisan: string;
  image: string;
}

export const CRAFTS: Craft[] = [
  {
    id: "kendi-melikan",
    name: "Kendi Tirta Melikan",
    category: "Gerabah",
    functionType: "Peralatan Rumah",
    region: "Melikan, Klaten",
    desc: "Wadah air minum tradisional yang menjaga kesegaran dan suhu air tetap sejuk secara alami melalui pori-pori tanah liat.",
    technique: "Teknik putaran miring khas perempuan Melikan.",
    artisan: "Ibu Sukinah",
    image: kendi,
  },
  {
    id: "vas-glasir-bayat",
    name: "Vas Glasir Seladon",
    category: "Keramik",
    functionType: "Dekorasi",
    region: "Bayat, Klaten",
    desc: "Vas keramik dengan lelehan glasir alami bersuhu tinggi yang memadukan siluet modern dengan nuansa bumi.",
    technique: "Meja putar cepat & glasir abu batuan alami.",
    artisan: "Pak Maryono",
    image: vas,
  },
  {
    id: "guci-mayong",
    name: "Guci Ukir Mayong",
    category: "Terakota",
    functionType: "Dekorasi",
    region: "Mayong, Jepara",
    desc: "Guci terakota bernuansa merah bata dengan sentuhan motif ukir flora yang diadaptasi dari seni ukir Jepara.",
    technique: "Cetak tekan & ukir tangan manual.",
    artisan: "Mas Rohman",
    image: guci,
  },
  {
    id: "cangkir-bumi",
    name: "Cangkir Teh Bumi",
    category: "Keramik",
    functionType: "Peralatan Rumah",
    region: "Bayat, Klaten",
    desc: "Set cangkir dan lepek mungil bertekstur kasar matte untuk menikmati seduhan teh poci melati hangat.",
    technique: "Pembakaran ganda stoneware 1200°C.",
    artisan: "Pak Maryono",
    image: keramik,
  },
  {
    id: "kuali-tanah",
    name: "Kuali Gudeg Tradisional",
    category: "Gerabah",
    functionType: "Peralatan Rumah",
    region: "Kasongan, Bantul",
    desc: "Periuk tanah liat tebal yang mendistribusikan panas lambat secara merata, menghasilkan aroma masakan yang otentik.",
    technique: "Teknik tatap pelanduk & pembakaran jerami terbuka.",
    artisan: "Mbah Warni",
    image: kuali,
  },
  {
    id: "pot-relief-taman",
    name: "Pot Sukulen Terakota",
    category: "Terakota",
    functionType: "Taman",
    region: "Mayong, Jepara",
    desc: "Wadah tanaman berpori aktif yang menjaga kelembapan akar dan cocok untuk interior tropis maupun Skandinavia.",
    technique: "Pembakaran tungku kayu tradisional.",
    artisan: "Mas Rohman",
    image: pot,
  },
];