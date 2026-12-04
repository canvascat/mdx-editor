import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ConfirmRequest, NameRequest } from "@/hooks/use-workspace";

type WorkspaceDialogsProps = {
	confirmRequest: ConfirmRequest | null;
	nameRequest: NameRequest | null;
};

export function WorkspaceDialogs({ confirmRequest, nameRequest }: WorkspaceDialogsProps) {
	return (
		<>
			<AlertDialog
				open={confirmRequest !== null}
				onOpenChange={(open) => {
					if (!open && confirmRequest) {
						confirmRequest.resolve(false);
					}
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>{confirmRequest?.title}</AlertDialogTitle>
						<AlertDialogDescription>{confirmRequest?.description}</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>{confirmRequest?.cancelLabel ?? "取消"}</AlertDialogCancel>
						<AlertDialogAction
							variant={confirmRequest?.destructive ? "destructive" : "default"}
							onClick={() => {
								confirmRequest?.resolve(true);
							}}
						>
							{confirmRequest?.confirmLabel}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<Dialog
				open={nameRequest !== null}
				onOpenChange={(open) => {
					if (!open && nameRequest) {
						nameRequest.resolve(null);
					}
				}}
			>
				{nameRequest ? <NameDialogForm key={nameRequest.title} request={nameRequest} /> : null}
			</Dialog>
		</>
	);
}

function NameDialogForm({ request }: { request: NameRequest }) {
	const [name, setName] = useState(request.initialValue);

	return (
		<DialogContent>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					request.resolve(name);
				}}
			>
				<DialogHeader>
					<DialogTitle>{request.title}</DialogTitle>
				</DialogHeader>
				<div className="grid gap-2 py-3">
					<Label htmlFor="workspace-entry-name">{request.label}</Label>
					<Input
						id="workspace-entry-name"
						value={name}
						autoFocus
						onChange={(event) => {
							setName(event.target.value);
						}}
					/>
				</div>
				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={() => {
							request.resolve(null);
						}}
					>
						取消
					</Button>
					<Button type="submit">{request.confirmLabel}</Button>
				</DialogFooter>
			</form>
		</DialogContent>
	);
}
