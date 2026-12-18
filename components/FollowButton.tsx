import { follow, unfollow } from "@/app/actions";
import { BookmarkCheckIcon, BookmarkIcon } from "@/components/icons";
import { Button, type ButtonSize } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";

type FollowButtonProps = {
  siren: string;
  followed: boolean;
  canFollow: boolean;
  size?: ButtonSize;
};

/** Trois états : suivie (formulaire relié à `unfollow`), pas de session, ou un formulaire relié à `follow`. */
export function FollowButton({ siren, followed, canFollow, size = "md" }: FollowButtonProps) {
  const long = size === "md";

  if (followed) {
    // Au survol ou au focus, le libellé annonce l'action : cliquer retire le suivi.
    return (
      <form action={unfollow.bind(null, siren)}>
        <SubmitButton variant="secondary" size={size} pendingLabel="Retrait…" className="group">
          <BookmarkCheckIcon className="size-4 text-primary" />
          <span className="group-hover:hidden group-focus-visible:hidden">{long ? "Entreprise suivie" : "Suivie"}</span>
          <span className="hidden group-hover:inline group-focus-visible:inline">Ne plus suivre</span>
        </SubmitButton>
      </form>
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
