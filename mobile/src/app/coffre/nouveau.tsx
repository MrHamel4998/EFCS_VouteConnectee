import { router } from "expo-router";
import CoffreForm from "@/components/CoffreForm";
import { createCoffre } from "@/api/coffre/coffreApi";
import { CoffreFormValues } from "@/types/coffre";
import { versCoffreInput } from "@/utils/validationCoffre";

const FORMULAIRE_VIDE: CoffreFormValues = {
  id: "",
  nom: "",
  code: "",
  tempMin: "",
  tempMax: "",
};

export default function NouveauCoffre() {
  // Crée coffres/{id}, puis revient à la liste (rechargée par useFocusEffect)
  const handleSubmit = async (values: CoffreFormValues) => {
    await createCoffre(values.id.trim(), versCoffreInput(values));
    router.back();
  };

  return (
    <CoffreForm
      initialValues={FORMULAIRE_VIDE}
      idModifiable
      submitLabel="Enregistrer le coffre"
      onSubmit={handleSubmit}
    />
  );
}