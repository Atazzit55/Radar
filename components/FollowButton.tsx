import { follow } from "@/app/actions";
import { BookmarkCheckIcon, BookmarkIcon } from "@/components/icons";
import { Button, type ButtonSize } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";

type FollowButtonProps = {
  siren: string;
  followed: boolean;
  canFollow: boolean;
  size?: ButtonSize;
};

/** Trois états : déjà suivie, pas de session, ou un formulaire relié à la Server Action `follow`. */
export function FollowButton({ siren, followed, canFollow, size = "md" }: FollowButtonProps) {
  const long = size === "md";

  if (followed) {
    return (
      <Button variant="secondary" size={size} disabled>
        <BookmarkCheckIcon className="size-4 text-primary" />
        {long ? "Entreprise suivie" : "Suivie"}
      </Button>
    );
  }

  if (!canFollow) {
    return (
      <Button variant="secondary" size={size} disabled title="Choisissez une session de démo pour suivre une entreprise">
        <BookmarkIcon className="size-4" />
        {long ? "Suivre l'entreprise" : "Suivre"}
      </Button>
    );
  }

  // bind fixe le SIREN : la Server Action reçoit follow(siren)
  return (
    <form action={follow.bind(null, siren)}>
      <SubmitButton variant={long ? "primary" : "secondary"} size={size} pendingLabel="Suivi…">
        <BookmarkIcon className="size-4" />
        {long ? "Suivre l'entreprise" : "Suivre"}
      </SubmitButton>
    </form>
  );
}
