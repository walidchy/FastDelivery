import {test,expect} from "@playwright/test";
import {randomUUID} from "node:crypto";

test("shop filters, favorite, cart and reload",async({page})=>{
  await page.goto("/");
  await page.getByRole("searchbox").or(page.getByPlaceholder("Rechercher un produit…")).fill("nova");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Favori Casque Nova Air").click();
  await page.getByLabel("Ajouter Casque Nova Air").click();
  await page.reload();
  await page.getByLabel("Mon panier").click();
  await expect(page.getByRole("dialog")).toContainText("Casque Nova Air");
  await page.getByLabel("Plus",{exact:true}).click();
  await expect(page.getByRole("dialog")).toContainText("Mon panier (2)");
  await page.getByLabel("Remove").click();
  await expect(page.getByRole("dialog")).toContainText("Votre panier est vide");
  await page.keyboard.press("Escape");
  await page.getByLabel("Favoris",{exact:true}).click();
  await expect(page.locator("article")).toHaveCount(1);
});

test("customer registers, pays with sandbox, follows order and cancels",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:/High-tech Casque Nova Air/}).click();
  await page.getByText("Ajouter au panier",{exact:true}).click();
  await page.getByText("Passer la commande").click();
  await page.getByText("Créer un compte",{exact:true}).click();
  await page.getByLabel("Nom complet").fill("Client Démo");
  await page.getByLabel("E-mail").fill(randomUUID()+"@example.test");
  await page.getByLabel("Mot de passe").fill(randomUUID());
  await page.getByText("Créer mon compte").click();
  await page.getByLabel("Ville").fill("Rabat");
  await page.getByLabel("Adresse de livraison").fill("12 rue de démonstration");
  await page.getByLabel("Téléphone").fill("0600000000");
  await expect(page.getByRole("dialog")).toContainText("Première commande");
  await page.getByText("Vérifier la commande").click();
  await page.getByText("Confirmer et payer").click();
  await page.getByRole("dialog").getByText("Suivre ma commande").click();
  await expect(page.getByText("Suivi de commande")).toBeVisible();
  page.on("dialog",d=>d.accept());
  await page.getByText("Annuler et rembourser").click();
  await expect(page.getByText("Remboursée",{exact:true})).toBeVisible();
});
